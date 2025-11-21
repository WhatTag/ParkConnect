/**
 * Resident Service - Database operations for resident/apartment owner management
 * Uses the UNITS table to manage residents
 */

import { getDatabase } from './db';
import type { Unit, UnitInput } from '../../types';

/**
 * Get all occupied units (residents)
 */
export const getAllResidents = async (): Promise<Unit[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `SELECT * FROM UNITS 
       WHERE is_occupied = 1 
       ORDER BY unit_number ASC`
    );
    
    const residents: Unit[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      residents.push({
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Unit);
    }
    
    return residents;
  } catch (error) {
    console.error('❌ Error getting all residents:', error);
    throw error;
  }
};

/**
 * Get resident by ID
 */
export const getResidentById = async (id: number): Promise<Unit | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM UNITS WHERE id = ?',
      [id]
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
    console.error('❌ Error getting resident by ID:', error);
    throw error;
  }
};

/**
 * Get resident by unit number
 */
export const getResidentByUnitNumber = async (unitNumber: string): Promise<Unit | null> => {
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
    console.error('❌ Error getting resident by unit number:', error);
    throw error;
  }
};

/**
 * Update resident information
 */
export const updateResident = async (id: number, resident: Partial<UnitInput>): Promise<void> => {
  const db = await getDatabase();
  
  try {
    const updates: string[] = [];
    const values: any[] = [];
    
    if (resident.owner_name !== undefined) {
      updates.push('owner_name = ?');
      values.push(resident.owner_name);
    }
    
    if (resident.owner_phone !== undefined) {
      updates.push('owner_phone = ?');
      values.push(resident.owner_phone);
    }
    
    if (resident.is_occupied !== undefined) {
      updates.push('is_occupied = ?');
      values.push(resident.is_occupied ? 1 : 0);
    }
    
    if (updates.length === 0) {
      return;
    }
    
    values.push(id);
    
    await db.executeSql(
      `UPDATE UNITS SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    console.log('✅ Resident updated successfully:', id);
  } catch (error) {
    console.error('❌ Error updating resident:', error);
    throw error;
  }
};

/**
 * Search residents by name or unit number
 */
export const searchResidents = async (query: string): Promise<Unit[]> => {
  const db = await getDatabase();
  
  try {
    const searchTerm = `%${query}%`;
    const result = await db.executeSql(
      `SELECT * FROM UNITS 
       WHERE is_occupied = 1 
       AND (unit_number LIKE ? OR owner_name LIKE ?)
       ORDER BY unit_number ASC`,
      [searchTerm, searchTerm]
    );
    
    const residents: Unit[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      residents.push({
        ...row,
        is_occupied: Boolean(row.is_occupied),
      } as Unit);
    }
    
    return residents;
  } catch (error) {
    console.error('❌ Error searching residents:', error);
    throw error;
  }
};

export default {
  getAllResidents,
  getResidentById,
  getResidentByUnitNumber,
  updateResident,
  searchResidents,
};

