/**
 * Resident Vehicle Service - Manage vehicles belonging to residents
 */

import { getDatabase } from './db';
import type { Vehicle, VehicleInput } from '../../types';

/**
 * Get all vehicles belonging to a specific resident/unit
 */
export const getVehiclesByResident = async (unitNumber: string): Promise<Vehicle[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `SELECT * FROM VEHICLES 
       WHERE apartment_number = ? AND category = 'Owner'
       ORDER BY created_at DESC`,
      [unitNumber]
    );
    
    const vehicles: Vehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      vehicles.push(result[0].rows.item(i) as Vehicle);
    }
    
    return vehicles;
  } catch (error) {
    console.error('❌ Error getting vehicles by resident:', error);
    throw error;
  }
};

/**
 * Get all vehicles belonging to a specific resident by unit ID
 */
export const getVehiclesByUnitId = async (unitId: number): Promise<Vehicle[]> => {
  const db = await getDatabase();
  
  try {
    // First get the unit number
    const unitResult = await db.executeSql(
      'SELECT unit_number FROM UNITS WHERE id = ?',
      [unitId]
    );
    
    if (unitResult[0].rows.length === 0) {
      return [];
    }
    
    const unitNumber = unitResult[0].rows.item(0).unit_number;
    
    // Then get vehicles for that unit
    return await getVehiclesByResident(unitNumber);
  } catch (error) {
    console.error('❌ Error getting vehicles by unit ID:', error);
    throw error;
  }
};

/**
 * Get resident vehicle count
 */
export const getResidentVehicleCount = async (unitNumber: string): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `SELECT COUNT(*) as count FROM VEHICLES 
       WHERE apartment_number = ? AND category = 'Owner'`,
      [unitNumber]
    );
    
    return result[0].rows.item(0).count;
  } catch (error) {
    console.error('❌ Error getting resident vehicle count:', error);
    throw error;
  }
};

/**
 * Add a vehicle for a resident
 * This is a wrapper around addVehicle that ensures proper linking
 */
export const addResidentVehicle = async (
  unitNumber: string,
  vehicle: Omit<VehicleInput, 'apartment_number' | 'category'>
): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `INSERT INTO VEHICLES (
        vehicle_number, owner_name, phone, apartment_number,
        vehicle_type, category, notes
      ) VALUES (?, ?, ?, ?, ?, 'Owner', ?)`,
      [
        vehicle.vehicle_number.toUpperCase(),
        vehicle.owner_name,
        vehicle.phone,
        unitNumber,
        vehicle.vehicle_type,
        vehicle.notes || null,
      ]
    );
    
    const insertId = result[0].insertId;
    console.log('✅ Resident vehicle added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding resident vehicle:', error);
    throw error;
  }
};

/**
 * Get resident statistics (total residents, total vehicles, etc.)
 */
export const getResidentStats = async (): Promise<{
  totalResidents: number;
  totalVehicles: number;
  residentsWithVehicles: number;
  residentsWithoutVehicles: number;
}> => {
  const db = await getDatabase();
  
  try {
    // Get total residents
    const residentsResult = await db.executeSql(
      'SELECT COUNT(*) as count FROM UNITS WHERE is_occupied = 1'
    );
    const totalResidents = residentsResult[0].rows.item(0).count;
    
    // Get total owner vehicles
    const vehiclesResult = await db.executeSql(
      "SELECT COUNT(*) as count FROM VEHICLES WHERE category = 'Owner'"
    );
    const totalVehicles = vehiclesResult[0].rows.item(0).count;
    
    // Get residents with vehicles
    const withVehiclesResult = await db.executeSql(
      `SELECT COUNT(DISTINCT apartment_number) as count 
       FROM VEHICLES 
       WHERE category = 'Owner'`
    );
    const residentsWithVehicles = withVehiclesResult[0].rows.item(0).count;
    
    return {
      totalResidents,
      totalVehicles,
      residentsWithVehicles,
      residentsWithoutVehicles: totalResidents - residentsWithVehicles,
    };
  } catch (error) {
    console.error('❌ Error getting resident stats:', error);
    throw error;
  }
};

export default {
  getVehiclesByResident,
  getVehiclesByUnitId,
  getResidentVehicleCount,
  addResidentVehicle,
  getResidentStats,
};

