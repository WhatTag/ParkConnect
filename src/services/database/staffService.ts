/**
 * Staff Service - Database operations for staff members
 */

import { getDatabase } from './db';
import type { Staff, StaffInput } from '../../types';

export interface StaffWithDetails extends Staff {
  common_area_name?: string;
  vehicle_count?: number;
}

/**
 * Add a new staff member
 */
export const addStaff = async (input: StaffInput): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `INSERT INTO STAFF (name, phone, role, common_area_id, notes) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        input.name,
        input.phone,
        input.role,
        input.common_area_id || null,
        input.notes || null,
      ]
    );
    
    const insertId = result[0].insertId;
    console.log('✅ Staff member added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding staff member:', error);
    throw error;
  }
};

/**
 * Get all staff members
 */
export const getAllStaff = async (): Promise<StaffWithDetails[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(`
      SELECT 
        s.*,
        ca.name as common_area_name,
        (SELECT COUNT(*) FROM VEHICLES v 
         WHERE v.staff_id = s.id AND v.category = 'Staff') as vehicle_count
      FROM STAFF s
      LEFT JOIN COMMON_AREAS ca ON s.common_area_id = ca.id
      ORDER BY s.name
    `);
    
    const staff: StaffWithDetails[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      staff.push({
        id: row.id,
        name: row.name,
        phone: row.phone,
        role: row.role,
        common_area_id: row.common_area_id,
        notes: row.notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
        common_area_name: row.common_area_name,
        vehicle_count: row.vehicle_count || 0,
      });
    }
    
    return staff;
  } catch (error) {
    console.error('❌ Error getting staff members:', error);
    throw error;
  }
};

/**
 * Get staff by ID
 */
export const getStaffById = async (id: number): Promise<StaffWithDetails | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `SELECT 
        s.*,
        ca.name as common_area_name,
        (SELECT COUNT(*) FROM VEHICLES v 
         WHERE v.staff_id = s.id AND v.category = 'Staff') as vehicle_count
      FROM STAFF s
      LEFT JOIN COMMON_AREAS ca ON s.common_area_id = ca.id
      WHERE s.id = ?`,
      [id]
    );
    
    if (result[0].rows.length > 0) {
      const row = result[0].rows.item(0);
      return {
        id: row.id,
        name: row.name,
        phone: row.phone,
        role: row.role,
        common_area_id: row.common_area_id,
        notes: row.notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
        common_area_name: row.common_area_name,
        vehicle_count: row.vehicle_count || 0,
      };
    }
    
    return null;
  } catch (error) {
    console.error('❌ Error getting staff by ID:', error);
    throw error;
  }
};

/**
 * Get staff by common area
 */
export const getStaffByCommonArea = async (commonAreaId: number): Promise<StaffWithDetails[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `SELECT 
        s.*,
        ca.name as common_area_name,
        (SELECT COUNT(*) FROM VEHICLES v 
         WHERE v.staff_id = s.id AND v.category = 'Staff') as vehicle_count
      FROM STAFF s
      LEFT JOIN COMMON_AREAS ca ON s.common_area_id = ca.id
      WHERE s.common_area_id = ?
      ORDER BY s.name`,
      [commonAreaId]
    );
    
    const staff: StaffWithDetails[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      staff.push({
        id: row.id,
        name: row.name,
        phone: row.phone,
        role: row.role,
        common_area_id: row.common_area_id,
        notes: row.notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
        common_area_name: row.common_area_name,
        vehicle_count: row.vehicle_count || 0,
      });
    }
    
    return staff;
  } catch (error) {
    console.error('❌ Error getting staff by common area:', error);
    throw error;
  }
};

/**
 * Update staff member
 */
export const updateStaff = async (
  id: number,
  input: Partial<StaffInput>
): Promise<void> => {
  const db = await getDatabase();

  try {
    const updates: string[] = [];
    const values: any[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }

    if (input.phone !== undefined) {
      updates.push('phone = ?');
      values.push(input.phone);
    }

    if (input.role !== undefined) {
      updates.push('role = ?');
      values.push(input.role);
    }

    if (input.common_area_id !== undefined) {
      updates.push('common_area_id = ?');
      values.push(input.common_area_id);
    }

    if (input.notes !== undefined) {
      updates.push('notes = ?');
      values.push(input.notes);
    }

    if (updates.length === 0) {
      return;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await db.executeSql(
      `UPDATE STAFF SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    console.log('✅ Staff member updated successfully');
  } catch (error) {
    console.error('❌ Error updating staff member:', error);
    throw error;
  }
};

/**
 * Delete staff member
 */
export const deleteStaff = async (id: number): Promise<void> => {
  const db = await getDatabase();

  try {
    await db.executeSql('DELETE FROM STAFF WHERE id = ?', [id]);
    console.log('✅ Staff member deleted successfully');
  } catch (error) {
    console.error('❌ Error deleting staff member:', error);
    throw error;
  }
};

/**
 * Search staff members
 */
export const searchStaff = async (query: string): Promise<StaffWithDetails[]> => {
  const db = await getDatabase();

  try {
    const searchPattern = `%${query}%`;
    const result = await db.executeSql(
      `SELECT
        s.*,
        ca.name as common_area_name,
        (SELECT COUNT(*) FROM VEHICLES v
         WHERE v.staff_id = s.id AND v.category = 'Staff') as vehicle_count
      FROM STAFF s
      LEFT JOIN COMMON_AREAS ca ON s.common_area_id = ca.id
      WHERE s.name LIKE ? OR s.phone LIKE ? OR s.role LIKE ?
      ORDER BY s.name`,
      [searchPattern, searchPattern, searchPattern]
    );

    const staff: StaffWithDetails[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      staff.push({
        id: row.id,
        name: row.name,
        phone: row.phone,
        role: row.role,
        common_area_id: row.common_area_id,
        notes: row.notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
        common_area_name: row.common_area_name,
        vehicle_count: row.vehicle_count || 0,
      });
    }

    return staff;
  } catch (error) {
    console.error('❌ Error searching staff:', error);
    throw error;
  }
};

export default {
  addStaff,
  getAllStaff,
  getStaffById,
  getStaffByCommonArea,
  updateStaff,
  deleteStaff,
  searchStaff,
};

