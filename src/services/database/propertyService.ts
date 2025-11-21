/**
 * Property Service - Operations for property master data tables
 * Handles buildings, floors, and units management
 */

import { getDatabase } from './db';
import type { Building, BuildingInput, Floor, FloorInput, Unit, UnitInput } from '../../types';

// ============================================
// BUILDING OPERATIONS
// ============================================

/**
 * Add a new building
 */
export const addBuilding = async (building: BuildingInput): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'INSERT INTO BUILDINGS (name, type, description) VALUES (?, ?, ?)',
      [building.name, building.type, building.description || null]
    );

    const insertId = result[0].insertId;
    console.log('✅ Building added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding building:', error);
    throw error;
  }
};

/**
 * Get all buildings
 */
export const getAllBuildings = async (): Promise<Building[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql('SELECT * FROM BUILDINGS ORDER BY name');
    
    const buildings: Building[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      buildings.push({
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Building);
    }
    
    return buildings;
  } catch (error) {
    console.error('❌ Error getting buildings:', error);
    throw error;
  }
};

/**
 * Get building by ID
 */
export const getBuildingById = async (id: number): Promise<Building | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql('SELECT * FROM BUILDINGS WHERE id = ?', [id]);
    
    if (result[0].rows.length > 0) {
      return result[0].rows.item(0) as Building;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting building:', error);
    throw error;
  }
};

// ============================================
// FLOOR OPERATIONS
// ============================================

/**
 * Add a new floor
 */
export const addFloor = async (floor: FloorInput): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'INSERT INTO FLOORS (building_id, floor_number, floor_name) VALUES (?, ?, ?)',
      [floor.building_id, floor.floor_number, floor.floor_name]
    );

    const insertId = result[0].insertId;
    console.log('✅ Floor added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding floor:', error);
    throw error;
  }
};

/**
 * Get all floors for a building
 */
export const getFloorsByBuilding = async (buildingId: number): Promise<Floor[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM FLOORS WHERE building_id = ? ORDER BY floor_number',
      [buildingId]
    );
    
    const floors: Floor[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      floors.push(result[0].rows.item(i) as Floor);
    }
    
    return floors;
  } catch (error) {
    console.error('❌ Error getting floors:', error);
    throw error;
  }
};

// ============================================
// UNIT OPERATIONS
// ============================================

/**
 * Add a new unit
 */
export const addUnit = async (unit: UnitInput): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `INSERT INTO UNITS (
        building_id, floor_id, unit_number, unit_type, 
        is_occupied, owner_name, owner_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        unit.building_id,
        unit.floor_id || null,
        unit.unit_number,
        unit.unit_type || null,
        unit.is_occupied ? 1 : 0,
        unit.owner_name || null,
        unit.owner_phone || null,
      ]
    );

    const insertId = result[0].insertId;
    console.log('✅ Unit added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding unit:', error);
    throw error;
  }
};

/**
 * Get all units
 */
export const getAllUnits = async (): Promise<Unit[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql('SELECT * FROM UNITS ORDER BY unit_number');

    const units: Unit[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      units.push({
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Unit);
    }

    return units;
  } catch (error) {
    console.error('❌ Error getting units:', error);
    throw error;
  }
};

/**
 * Get units by building
 */
export const getUnitsByBuilding = async (buildingId: number): Promise<Unit[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      'SELECT * FROM UNITS WHERE building_id = ? ORDER BY unit_number',
      [buildingId]
    );

    const units: Unit[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      units.push({
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Unit);
    }

    return units;
  } catch (error) {
    console.error('❌ Error getting units by building:', error);
    throw error;
  }
};

/**
 * Get units by floor
 */
export const getUnitsByFloor = async (floorId: number): Promise<Unit[]> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      'SELECT * FROM UNITS WHERE floor_id = ? ORDER BY unit_number',
      [floorId]
    );

    const units: Unit[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      units.push({
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Unit);
    }

    return units;
  } catch (error) {
    console.error('❌ Error getting units by floor:', error);
    throw error;
  }
};

/**
 * Get unit by unit number
 */
export const getUnitByNumber = async (unitNumber: string): Promise<Unit | null> => {
  const db = await getDatabase();

  try {
    const result = await db.executeSql(
      'SELECT * FROM UNITS WHERE unit_number = ?',
      [unitNumber]
    );

    if (result[0].rows.length > 0) {
      const row = result[0].rows.item(0);
      return {
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Unit;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting unit by number:', error);
    throw error;
  }
};

export default {
  addBuilding,
  getAllBuildings,
  getBuildingById,
  addFloor,
  getFloorsByBuilding,
  addUnit,
  getAllUnits,
  getUnitsByBuilding,
  getUnitsByFloor,
  getUnitByNumber,
};

