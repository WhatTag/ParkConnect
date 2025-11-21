/**
 * Visitor Alert Service
 * Monitors visitor activity and generates alerts
 */

import { getDatabase } from './database/db';
import type { VisitorAlert, AlertConfig } from '../types/alerts';
import type { Vehicle } from '../types';
import { getSetting } from './appSettingsService';

/**
 * Check for overstaying visitors
 * Returns visitors who have stayed longer than threshold
 */
export const checkOverstayingVisitors = async (): Promise<VisitorAlert[]> => {
  try {
    const db = await getDatabase();
    const threshold = await getSetting('overstayThreshold');

    const query = `
      SELECT 
        v.*,
        vl.id as visit_id,
        vl.entry_time,
        CAST((julianday('now') - julianday(vl.entry_time)) * 24 AS INTEGER) as duration_hours
      FROM VEHICLES v
      INNER JOIN VISIT_LOG vl ON v.id = vl.vehicle_id
      WHERE v.category = 'Visitor'
        AND vl.exit_time IS NULL
        AND (julianday('now') - julianday(vl.entry_time)) * 24 > ?
      ORDER BY vl.entry_time ASC
    `;

    const [results] = await db.executeSql(query, [threshold]);
    const alerts: VisitorAlert[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      const row = results.rows.item(i);
      const durationHours = row.duration_hours;

      alerts.push({
        id: `overstay_${row.visit_id}`,
        type: 'overstay',
        vehicle: {
          id: row.id,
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
        message: `${row.owner_name} has been here for ${durationHours} hours`,
        timestamp: new Date().toISOString(),
        severity: durationHours > threshold * 2 ? 'high' : 'medium',
        visitId: row.visit_id,
        entryTime: row.entry_time,
        duration: durationHours,
      });
    }

    return alerts;
  } catch (error) {
    console.error('❌ Error checking overstaying visitors:', error);
    return [];
  }
};

/**
 * Check for frequent visitors
 * Returns visitors who visited more than threshold times in last 30 days
 */
export const checkFrequentVisitors = async (): Promise<VisitorAlert[]> => {
  try {
    const db = await getDatabase();
    const threshold = await getSetting('frequentVisitorThreshold');

    const query = `
      SELECT 
        v.*,
        COUNT(vl.id) as visit_count
      FROM VEHICLES v
      INNER JOIN VISIT_LOG vl ON v.id = vl.vehicle_id
      WHERE v.category = 'Visitor'
        AND vl.entry_time >= datetime('now', '-30 days')
      GROUP BY v.id
      HAVING COUNT(vl.id) > ?
      ORDER BY visit_count DESC
    `;

    const [results] = await db.executeSql(query, [threshold]);
    const alerts: VisitorAlert[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      const row = results.rows.item(i);
      const visitCount = row.visit_count;

      alerts.push({
        id: `frequent_${row.id}`,
        type: 'frequent',
        vehicle: {
          id: row.id,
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
        message: `${row.owner_name} visited ${visitCount} times in last 30 days`,
        timestamp: new Date().toISOString(),
        severity: visitCount > threshold * 2 ? 'high' : 'medium',
        visitCount,
      });
    }

    return alerts;
  } catch (error) {
    console.error('❌ Error checking frequent visitors:', error);
    return [];
  }
};

/**
 * Check for late night visitors
 * Returns visitors who entered after configured late night hour
 */
export const checkLateNightVisitors = async (): Promise<VisitorAlert[]> => {
  try {
    const db = await getDatabase();
    const lateNightHour = await getSetting('lateNightHour');

    const query = `
      SELECT 
        v.*,
        vl.id as visit_id,
        vl.entry_time,
        CAST(strftime('%H', vl.entry_time) AS INTEGER) as entry_hour
      FROM VEHICLES v
      INNER JOIN VISIT_LOG vl ON v.id = vl.vehicle_id
      WHERE v.category = 'Visitor'
        AND vl.exit_time IS NULL
        AND vl.entry_time >= datetime('now', 'start of day')
        AND CAST(strftime('%H', vl.entry_time) AS INTEGER) >= ?
      ORDER BY vl.entry_time DESC
    `;

    const [results] = await db.executeSql(query, [lateNightHour]);
    const alerts: VisitorAlert[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      const row = results.rows.item(i);

      alerts.push({
        id: `late_night_${row.visit_id}`,
        type: 'late_night',
        vehicle: {
          id: row.id,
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
        message: `${row.owner_name} entered at ${new Date(row.entry_time).toLocaleTimeString()}`,
        timestamp: new Date().toISOString(),
        severity: 'low',
        visitId: row.visit_id,
        entryTime: row.entry_time,
      });
    }

    return alerts;
  } catch (error) {
    console.error('❌ Error checking late night visitors:', error);
    return [];
  }
};

/**
 * Get all active alerts
 * Returns combined list of all alert types
 */
export const getAllAlerts = async (): Promise<VisitorAlert[]> => {
  try {
    const [overstay, frequent, lateNight] = await Promise.all([
      checkOverstayingVisitors(),
      checkFrequentVisitors(),
      checkLateNightVisitors(),
    ]);

    return [...overstay, ...frequent, ...lateNight].sort((a, b) => {
      // Sort by severity (high > medium > low)
      const severityOrder = { high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  } catch (error) {
    console.error('❌ Error getting all alerts:', error);
    return [];
  }
};

/**
 * Get alert count by type
 */
export const getAlertCounts = async (): Promise<{
  overstay: number;
  frequent: number;
  late_night: number;
  total: number;
}> => {
  try {
    const alerts = await getAllAlerts();

    return {
      overstay: alerts.filter(a => a.type === 'overstay').length,
      frequent: alerts.filter(a => a.type === 'frequent').length,
      late_night: alerts.filter(a => a.type === 'late_night').length,
      total: alerts.length,
    };
  } catch (error) {
    console.error('❌ Error getting alert counts:', error);
    return { overstay: 0, frequent: 0, late_night: 0, total: 0 };
  }
};

