/**
 * Vehicle Service - CRUD operations for VEHICLES table
 * Handles all vehicle-related database operations
 */

import { getDatabase } from './db';
import type { Vehicle, VehicleInput, VehicleSearchParams, VehicleStats, VisitorWithContact } from '../../types';

/**
 * Add a new vehicle to the database
 */
export const addVehicle = async (vehicle: VehicleInput): Promise<number> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      `INSERT INTO VEHICLES (
        vehicle_number, owner_name, phone, apartment_number,
        vehicle_type, category, visiting_unit_id, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        vehicle.vehicle_number.toUpperCase(),
        vehicle.owner_name,
        vehicle.phone,
        vehicle.apartment_number,
        vehicle.vehicle_type,
        vehicle.category,
        vehicle.visiting_unit_id || null,
        vehicle.notes || null,
      ]
    );

    const insertId = result[0].insertId;
    console.log('✅ Vehicle added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding vehicle:', error);
    throw error;
  }
};

/**
 * Update an existing vehicle
 */
export const updateVehicle = async (id: number, vehicle: VehicleInput): Promise<void> => {
  const db = await getDatabase();

  try {
    await db.executeSql(
      `UPDATE VEHICLES SET
        vehicle_number = ?, owner_name = ?, phone = ?,
        apartment_number = ?, vehicle_type = ?, category = ?,
        visiting_unit_id = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [
        vehicle.vehicle_number.toUpperCase(),
        vehicle.owner_name,
        vehicle.phone,
        vehicle.apartment_number,
        vehicle.vehicle_type,
        vehicle.category,
        vehicle.visiting_unit_id || null,
        vehicle.notes || null,
        id,
      ]
    );
    console.log('✅ Vehicle updated successfully:', id);
  } catch (error) {
    console.error('❌ Error updating vehicle:', error);
    throw error;
  }
};

/**
 * Delete a vehicle by ID
 * Also deletes associated VISIT_LOG records (handled by CASCADE, but we do it explicitly for logging)
 */
export const deleteVehicle = async (id: number): Promise<void> => {
  const db = await getDatabase();

  try {
    // Use transaction to ensure data integrity
    await db.transaction(async (tx) => {
      // First, delete associated visit log records
      const visitLogResult = await tx.executeSql(
        'DELETE FROM VISIT_LOG WHERE vehicle_id = ?',
        [id]
      );
      const visitLogCount = visitLogResult[0].rowsAffected;
      console.log(`✅ Deleted ${visitLogCount} visit log record(s) for vehicle ${id}`);

      // Then delete the vehicle record
      const vehicleResult = await tx.executeSql(
        'DELETE FROM VEHICLES WHERE id = ?',
        [id]
      );

      if (vehicleResult[0].rowsAffected === 0) {
        throw new Error(`Vehicle with ID ${id} not found`);
      }

      console.log(`✅ Vehicle deleted successfully: ${id}`);
    });
  } catch (error) {
    console.error('❌ Error deleting vehicle:', error);
    throw error;
  }
};

/**
 * Get vehicle by ID
 */
export const getVehicleById = async (id: number): Promise<Vehicle | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM VEHICLES WHERE id = ?',
      [id]
    );
    
    if (result[0].rows.length > 0) {
      return result[0].rows.item(0) as Vehicle;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting vehicle by ID:', error);
    throw error;
  }
};

/**
 * Get vehicle by vehicle number
 */
export const getVehicleByNumber = async (vehicleNumber: string): Promise<Vehicle | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM VEHICLES WHERE vehicle_number = ?',
      [vehicleNumber.toUpperCase()]
    );
    
    if (result[0].rows.length > 0) {
      return result[0].rows.item(0) as Vehicle;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting vehicle by number:', error);
    throw error;
  }
};

/**
 * Get all vehicles
 */
export const getAllVehicles = async (): Promise<Vehicle[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      'SELECT * FROM VEHICLES ORDER BY created_at DESC'
    );

    const vehicles: Vehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      vehicles.push(result[0].rows.item(i) as Vehicle);
    }

    return vehicles;
  } catch (error) {
    console.error('❌ Error getting all vehicles:', error);
    throw error;
  }
};

/**
 * Get vehicles filtered by unit number (for Resident role)
 * Returns only vehicles belonging to the specified unit
 */
export const getVehiclesByUnit = async (unitNumber: string): Promise<Vehicle[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      'SELECT * FROM VEHICLES WHERE apartment_number = ? ORDER BY created_at DESC',
      [unitNumber]
    );

    const vehicles: Vehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      vehicles.push(result[0].rows.item(i) as Vehicle);
    }

    console.log(`✅ Found ${vehicles.length} vehicles for unit ${unitNumber}`);
    return vehicles;
  } catch (error) {
    console.error('❌ Error getting vehicles by unit:', error);
    throw error;
  }
};

/**
 * Search vehicles with filters
 */
export const searchVehicles = async (params: VehicleSearchParams): Promise<Vehicle[]> => {
  const db = await getDatabase();
  
  try {
    let query = 'SELECT * FROM VEHICLES WHERE 1=1';
    const queryParams: (string | number)[] = [];

    // Add search query filter
    if (params.query) {
      query += ` AND (
        vehicle_number LIKE ? OR 
        owner_name LIKE ? OR 
        apartment_number LIKE ?
      )`;
      const searchTerm = `%${params.query}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // Add category filter
    if (params.category) {
      query += ' AND category = ?';
      queryParams.push(params.category);
    }

    // Add vehicle type filter
    if (params.vehicle_type) {
      query += ' AND vehicle_type = ?';
      queryParams.push(params.vehicle_type);
    }

    query += ' ORDER BY created_at DESC';

    // Add pagination
    if (params.limit) {
      query += ' LIMIT ?';
      queryParams.push(params.limit);
      
      if (params.offset) {
        query += ' OFFSET ?';
        queryParams.push(params.offset);
      }
    }

    const result = await db.executeSql(query, queryParams);
    
    const vehicles: Vehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      vehicles.push(result[0].rows.item(i) as Vehicle);
    }
    
    return vehicles;
  } catch (error) {
    console.error('❌ Error searching vehicles:', error);
    throw error;
  }
};

/**
 * Get vehicles by category
 */
export const getVehiclesByCategory = async (category: 'Owner' | 'Visitor'): Promise<Vehicle[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      'SELECT * FROM VEHICLES WHERE category = ? ORDER BY created_at DESC',
      [category]
    );

    const vehicles: Vehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      vehicles.push(result[0].rows.item(i) as Vehicle);
    }

    return vehicles;
  } catch (error) {
    console.error('❌ Error getting vehicles by category:', error);
    throw error;
  }
};

/**
 * Get vehicle statistics
 */
export const getVehicleStats = async (): Promise<VehicleStats> => {
  const db = await getDatabase();

  try {
    // Get total vehicles
    const totalResult = await db.executeSql(
      'SELECT COUNT(*) as count FROM VEHICLES'
    );
    const totalVehicles = totalResult[0].rows.item(0).count;

    // Get total owners
    const ownersResult = await db.executeSql(
      "SELECT COUNT(*) as count FROM VEHICLES WHERE category = 'Owner'"
    );
    const totalOwners = ownersResult[0].rows.item(0).count;

    // Get total visitors
    const visitorsResult = await db.executeSql(
      "SELECT COUNT(*) as count FROM VEHICLES WHERE category = 'Visitor'"
    );
    const totalVisitors = visitorsResult[0].rows.item(0).count;

    // Get active visitors (those with no exit_time)
    const activeVisitorsResult = await db.executeSql(
      `SELECT COUNT(DISTINCT v.id) as count
       FROM VEHICLES v
       INNER JOIN VISIT_LOG vl ON v.id = vl.vehicle_id
       WHERE v.category = 'Visitor' AND vl.exit_time IS NULL`
    );
    const activeVisitors = activeVisitorsResult[0].rows.item(0).count;

    // Get two wheelers count
    const twoWheelersResult = await db.executeSql(
      "SELECT COUNT(*) as count FROM VEHICLES WHERE vehicle_type = '2W'"
    );
    const twoWheelers = twoWheelersResult[0].rows.item(0).count;

    // Get four wheelers count
    const fourWheelersResult = await db.executeSql(
      "SELECT COUNT(*) as count FROM VEHICLES WHERE vehicle_type = '4W'"
    );
    const fourWheelers = fourWheelersResult[0].rows.item(0).count;

    return {
      totalVehicles,
      totalOwners,
      totalVisitors,
      activeVisitors,
      twoWheelers,
      fourWheelers,
    };
  } catch (error) {
    console.error('❌ Error getting vehicle stats:', error);
    throw error;
  }
};

/**
 * Check if vehicle number already exists
 */
export const vehicleNumberExists = async (vehicleNumber: string, excludeId?: number): Promise<boolean> => {
  const db = await getDatabase();

  try {
    let query = 'SELECT COUNT(*) as count FROM VEHICLES WHERE vehicle_number = ?';
    const params: (string | number)[] = [vehicleNumber.toUpperCase()];

    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }

    const result = await db.executeSql(query, params);
    return result[0].rows.item(0).count > 0;
  } catch (error) {
    console.error('❌ Error checking vehicle number:', error);
    throw error;
  }
};

/**
 * Get active visitors with unit owner contact information
 * Joins VEHICLES, VISIT_LOG, and UNITS tables to get complete contact info
 */
export const getActiveVisitorsWithContact = async (): Promise<VisitorWithContact[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      `SELECT
        v.*,
        vl.id as visit_id,
        vl.entry_time,
        vl.exit_time,
        u.unit_number,
        u.owner_name as unit_owner_name,
        u.owner_phone as unit_owner_phone
      FROM VEHICLES v
      INNER JOIN VISIT_LOG vl ON v.id = vl.vehicle_id
      LEFT JOIN UNITS u ON v.visiting_unit_id = u.id
      WHERE v.category = 'Visitor'
        AND vl.exit_time IS NULL
      ORDER BY vl.entry_time DESC`
    );

    const visitors: VisitorWithContact[] = [];

    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      visitors.push({
        id: row.id,
        vehicle_number: row.vehicle_number,
        owner_name: row.owner_name,
        phone: row.phone,
        apartment_number: row.apartment_number,
        vehicle_type: row.vehicle_type,
        category: row.category,
        visiting_unit_id: row.visiting_unit_id,
        notes: row.notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
        visit_id: row.visit_id,
        entry_time: row.entry_time,
        exit_time: row.exit_time,
        unit_number: row.unit_number,
        unit_owner_name: row.unit_owner_name,
        unit_owner_phone: row.unit_owner_phone,
      });
    }

    return visitors;
  } catch (error) {
    console.error('❌ Error getting active visitors with contact:', error);
    throw error;
  }
};

/**
 * Get visitor with contact information by vehicle ID
 */
export const getVisitorWithContactById = async (vehicleId: number): Promise<VisitorWithContact | null> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      `SELECT
        v.*,
        vl.id as visit_id,
        vl.entry_time,
        vl.exit_time,
        u.unit_number,
        u.owner_name as unit_owner_name,
        u.owner_phone as unit_owner_phone
      FROM VEHICLES v
      LEFT JOIN VISIT_LOG vl ON v.id = vl.vehicle_id AND vl.exit_time IS NULL
      LEFT JOIN UNITS u ON v.visiting_unit_id = u.id
      WHERE v.id = ? AND v.category = 'Visitor'`,
      [vehicleId]
    );

    if (result[0].rows.length === 0) {
      return null;
    }

    const row = result[0].rows.item(0);
    return {
      id: row.id,
      vehicle_number: row.vehicle_number,
      owner_name: row.owner_name,
      phone: row.phone,
      apartment_number: row.apartment_number,
      vehicle_type: row.vehicle_type,
      category: row.category,
      visiting_unit_id: row.visiting_unit_id,
      notes: row.notes,
      created_at: row.created_at,
      updated_at: row.updated_at,
      visit_id: row.visit_id,
      entry_time: row.entry_time,
      exit_time: row.exit_time,
      unit_number: row.unit_number,
      unit_owner_name: row.unit_owner_name,
      unit_owner_phone: row.unit_owner_phone,
    };
  } catch (error) {
    console.error('❌ Error getting visitor with contact:', error);
    throw error;
  }
};

/**
 * Get existing vehicles for a resident by name, phone, and unit number
 * Used to check if a resident already has vehicles registered
 */
export const getExistingVehiclesForResident = async (
  ownerName: string,
  phone: string,
  apartmentNumber: string
): Promise<Vehicle[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      `SELECT * FROM VEHICLES
       WHERE owner_name = ? AND phone = ? AND apartment_number = ?
       ORDER BY created_at DESC`,
      [ownerName, phone, apartmentNumber]
    );

    const vehicles: Vehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      vehicles.push(result[0].rows.item(i) as Vehicle);
    }

    return vehicles;
  } catch (error) {
    console.error('❌ Error getting existing vehicles for resident:', error);
    throw error;
  }
};

/**
 * Check if a vehicle number exists and is active (for visitor re-entry validation)
 * Returns the vehicle if it exists and is active, null otherwise
 */
export const getActiveVehicleByNumber = async (vehicleNumber: string): Promise<Vehicle | null> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      `SELECT v.* FROM VEHICLES v
       WHERE v.vehicle_number = ?`,
      [vehicleNumber.toUpperCase()]
    );

    if (result[0].rows.length > 0) {
      return result[0].rows.item(0) as Vehicle;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting active vehicle by number:', error);
    throw error;
  }
};

/**
 * Get vehicle details with owner information for duplicate error messages
 */
export const getVehicleWithOwnerInfo = async (vehicleNumber: string): Promise<{
  vehicle: Vehicle;
  ownerName: string;
  unitNumber: string;
} | null> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      `SELECT * FROM VEHICLES WHERE vehicle_number = ?`,
      [vehicleNumber.toUpperCase()]
    );

    if (result[0].rows.length > 0) {
      const vehicle = result[0].rows.item(0) as Vehicle;
      return {
        vehicle,
        ownerName: vehicle.owner_name,
        unitNumber: vehicle.apartment_number,
      };
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting vehicle with owner info:', error);
    throw error;
  }
};

export default {
  addVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicleByNumber,
  getAllVehicles,
  getVehiclesByUnit,
  searchVehicles,
  getVehiclesByCategory,
  getVehicleStats,
  vehicleNumberExists,
  getActiveVisitorsWithContact,
  getVisitorWithContactById,
  getExistingVehiclesForResident,
  getActiveVehicleByNumber,
  getVehicleWithOwnerInfo,
};

