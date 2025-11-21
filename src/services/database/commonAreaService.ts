/**
 * Common Area Service - Database operations for common areas
 */

import { getDatabase } from './db';
import type { CommonArea, CommonAreaInput } from '../../types';

/**
 * Add a new common area
 */
export const addCommonArea = async (input: CommonAreaInput): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `INSERT INTO COMMON_AREAS (name, type, description) 
       VALUES (?, ?, ?)`,
      [input.name, input.type, input.description || null]
    );
    
    const insertId = result[0].insertId;
    console.log('✅ Common area added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding common area:', error);
    throw error;
  }
};

/**
 * Get all common areas
 */
export const getAllCommonAreas = async (): Promise<CommonArea[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql('SELECT * FROM COMMON_AREAS ORDER BY name');
    
    const commonAreas: CommonArea[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      commonAreas.push(row as CommonArea);
    }
    
    return commonAreas;
  } catch (error) {
    console.error('❌ Error getting common areas:', error);
    throw error;
  }
};

/**
 * Get common area by ID
 */
export const getCommonAreaById = async (id: number): Promise<CommonArea | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM COMMON_AREAS WHERE id = ?',
      [id]
    );
    
    if (result[0].rows.length > 0) {
      return result[0].rows.item(0) as CommonArea;
    }
    
    return null;
  } catch (error) {
    console.error('❌ Error getting common area by ID:', error);
    throw error;
  }
};

/**
 * Update common area
 */
export const updateCommonArea = async (
  id: number,
  input: Partial<CommonAreaInput>
): Promise<void> => {
  const db = await getDatabase();
  
  try {
    const updates: string[] = [];
    const values: any[] = [];
    
    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }
    
    if (input.type !== undefined) {
      updates.push('type = ?');
      values.push(input.type);
    }
    
    if (input.description !== undefined) {
      updates.push('description = ?');
      values.push(input.description);
    }
    
    if (updates.length === 0) {
      return;
    }
    
    values.push(id);
    
    await db.executeSql(
      `UPDATE COMMON_AREAS SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    console.log('✅ Common area updated successfully');
  } catch (error) {
    console.error('❌ Error updating common area:', error);
    throw error;
  }
};

/**
 * Delete common area
 */
export const deleteCommonArea = async (id: number): Promise<void> => {
  const db = await getDatabase();
  
  try {
    await db.executeSql('DELETE FROM COMMON_AREAS WHERE id = ?', [id]);
    console.log('✅ Common area deleted successfully');
  } catch (error) {
    console.error('❌ Error deleting common area:', error);
    throw error;
  }
};

export default {
  addCommonArea,
  getAllCommonAreas,
  getCommonAreaById,
  updateCommonArea,
  deleteCommonArea,
};

