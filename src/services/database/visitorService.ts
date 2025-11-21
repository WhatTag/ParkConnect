/**
 * Visitor Service - Operations for VISIT_LOG table
 * Handles visitor entry/exit tracking and history
 */

import { getDatabase } from './db';
import type { VisitLog, VisitLogInput, VisitorWithVehicle } from '../../types';

/**
 * Add a new visitor entry
 */
export const addVisitor = async (input: VisitLogInput): Promise<number> => {
  const db = await getDatabase();
  
  try {
    const entryTime = input.entry_time || new Date().toISOString();
    
    const result = await db.executeSql(
      'INSERT INTO VISIT_LOG (vehicle_id, entry_time) VALUES (?, ?)',
      [input.vehicle_id, entryTime]
    );

    const insertId = result[0].insertId;
    console.log('✅ Visitor entry added successfully:', insertId);
    return insertId;
  } catch (error) {
    console.error('❌ Error adding visitor entry:', error);
    throw error;
  }
};

/**
 * Mark visitor exit
 */
export const markVisitorExit = async (visitId: number, exitTime?: string): Promise<void> => {
  const db = await getDatabase();
  
  try {
    const exit = exitTime || new Date().toISOString();
    
    await db.executeSql(
      'UPDATE VISIT_LOG SET exit_time = ? WHERE id = ?',
      [exit, visitId]
    );
    
    console.log('✅ Visitor exit marked successfully:', visitId);
  } catch (error) {
    console.error('❌ Error marking visitor exit:', error);
    throw error;
  }
};

/**
 * Get active visitors (no exit time)
 */
export const getActiveVisitors = async (): Promise<VisitorWithVehicle[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      `SELECT 
        vl.id, vl.vehicle_id, vl.entry_time, vl.exit_time,
        v.id as vehicle_id, v.vehicle_number, v.owner_name, v.phone,
        v.apartment_number, v.vehicle_type, v.category, v.notes,
        v.created_at, v.updated_at
      FROM VISIT_LOG vl
      INNER JOIN VEHICLES v ON vl.vehicle_id = v.id
      WHERE vl.exit_time IS NULL AND v.category = 'Visitor'
      ORDER BY vl.entry_time DESC`
    );
    
    const visitors: VisitorWithVehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      visitors.push({
        id: row.id,
        vehicle_id: row.vehicle_id,
        entry_time: row.entry_time,
        exit_time: row.exit_time,
        vehicle: {
          id: row.vehicle_id,
          vehicle_number: row.vehicle_number,
          owner_name: row.owner_name,
          phone: row.phone,
          apartment_number: row.apartment_number,
          vehicle_type: row.vehicle_type,
          category: row.category,
          notes: row.notes,
          created_at: row.created_at,
          updated_at: row.updated_at,
        },
      });
    }
    
    return visitors;
  } catch (error) {
    console.error('❌ Error getting active visitors:', error);
    throw error;
  }
};

/**
 * Get visitor history (all visits)
 */
export const getVisitorHistory = async (limit?: number): Promise<VisitorWithVehicle[]> => {
  const db = await getDatabase();
  
  try {
    let query = `
      SELECT 
        vl.id, vl.vehicle_id, vl.entry_time, vl.exit_time,
        v.id as vehicle_id, v.vehicle_number, v.owner_name, v.phone,
        v.apartment_number, v.vehicle_type, v.category, v.notes,
        v.created_at, v.updated_at
      FROM VISIT_LOG vl
      INNER JOIN VEHICLES v ON vl.vehicle_id = v.id
      WHERE v.category = 'Visitor'
      ORDER BY vl.entry_time DESC
    `;
    
    const params: number[] = [];
    if (limit) {
      query += ' LIMIT ?';
      params.push(limit);
    }
    
    const result = await db.executeSql(query, params);
    
    const visitors: VisitorWithVehicle[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      visitors.push({
        id: row.id,
        vehicle_id: row.vehicle_id,
        entry_time: row.entry_time,
        exit_time: row.exit_time,
        vehicle: {
          id: row.vehicle_id,
          vehicle_number: row.vehicle_number,
          owner_name: row.owner_name,
          phone: row.phone,
          apartment_number: row.apartment_number,
          vehicle_type: row.vehicle_type,
          category: row.category,
          notes: row.notes,
          created_at: row.created_at,
          updated_at: row.updated_at,
        },
      });
    }
    
    return visitors;
  } catch (error) {
    console.error('❌ Error getting visitor history:', error);
    throw error;
  }
};

/**
 * Delete a visitor entry
 */
export const deleteVisitor = async (visitId: number): Promise<void> => {
  const db = await getDatabase();
  
  try {
    await db.executeSql('DELETE FROM VISIT_LOG WHERE id = ?', [visitId]);
    console.log('✅ Visitor entry deleted successfully:', visitId);
  } catch (error) {
    console.error('❌ Error deleting visitor entry:', error);
    throw error;
  }
};

/**
 * Get visit logs for a specific vehicle
 */
export const getVehicleVisitLogs = async (vehicleId: number): Promise<VisitLog[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM VISIT_LOG WHERE vehicle_id = ? ORDER BY entry_time DESC',
      [vehicleId]
    );
    
    const logs: VisitLog[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      logs.push(result[0].rows.item(i) as VisitLog);
    }
    
    return logs;
  } catch (error) {
    console.error('❌ Error getting vehicle visit logs:', error);
    throw error;
  }
};

/**
 * Get active visit for a vehicle (if any)
 */
export const getActiveVisitForVehicle = async (vehicleId: number): Promise<VisitLog | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT * FROM VISIT_LOG WHERE vehicle_id = ? AND exit_time IS NULL ORDER BY entry_time DESC LIMIT 1',
      [vehicleId]
    );
    
    if (result[0].rows.length > 0) {
      return result[0].rows.item(0) as VisitLog;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting active visit:', error);
    throw error;
  }
};

export default {
  addVisitor,
  markVisitorExit,
  getActiveVisitors,
  getVisitorHistory,
  deleteVisitor,
  getVehicleVisitLogs,
  getActiveVisitForVehicle,
};

