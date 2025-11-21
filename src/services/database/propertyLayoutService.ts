/**
 * Property Layout Service - Get building statistics and layout information
 */

import { getDatabase } from './db';
import type { Building, Unit } from '../../types';

export interface BuildingStats {
  building: Building;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  occupancyRate: number;
}

export interface UnitWithDetails extends Unit {
  building_name?: string;
  floor_name?: string;
  vehicle_count?: number;
}

/**
 * Get statistics for all buildings
 */
export const getBuildingStats = async (): Promise<BuildingStats[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(`
      SELECT 
        b.*,
        COUNT(u.id) as total_units,
        SUM(CASE WHEN u.is_occupied = 1 THEN 1 ELSE 0 END) as occupied_units
      FROM BUILDINGS b
      LEFT JOIN UNITS u ON b.id = u.building_id
      GROUP BY b.id
      ORDER BY b.name
    `);
    
    const stats: BuildingStats[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      const totalUnits = row.total_units || 0;
      const occupiedUnits = row.occupied_units || 0;
      const vacantUnits = totalUnits - occupiedUnits;
      const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0;
      
      stats.push({
        building: {
          id: row.id,
          name: row.name,
          type: row.type,
          description: row.description,
          created_at: row.created_at,
        },
        totalUnits,
        occupiedUnits,
        vacantUnits,
        occupancyRate,
      });
    }
    
    return stats;
  } catch (error) {
    console.error('❌ Error getting building stats:', error);
    throw error;
  }
};

/**
 * Get units with full details (building name, floor name, vehicle count)
 */
export const getUnitsWithDetails = async (buildingId: number): Promise<UnitWithDetails[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(`
      SELECT 
        u.*,
        b.name as building_name,
        f.floor_name,
        (SELECT COUNT(*) FROM VEHICLES v 
         WHERE v.apartment_number = u.unit_number 
         AND v.category = 'Owner') as vehicle_count
      FROM UNITS u
      INNER JOIN BUILDINGS b ON u.building_id = b.id
      LEFT JOIN FLOORS f ON u.floor_id = f.id
      WHERE u.building_id = ?
      ORDER BY u.unit_number
    `, [buildingId]);
    
    const units: UnitWithDetails[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      const row = result[0].rows.item(i);
      units.push({
        id: row.id,
        building_id: row.building_id,
        floor_id: row.floor_id,
        unit_number: row.unit_number,
        unit_type: row.unit_type,
        is_occupied: Boolean(row.is_occupied),
        owner_name: row.owner_name,
        owner_phone: row.owner_phone,
        created_at: row.created_at,
        building_name: row.building_name,
        floor_name: row.floor_name,
        vehicle_count: row.vehicle_count || 0,
      });
    }
    
    return units;
  } catch (error) {
    console.error('❌ Error getting units with details:', error);
    throw error;
  }
};

/**
 * Get units grouped by floor for a building
 */
export const getUnitsGroupedByFloor = async (buildingId: number): Promise<Map<string, UnitWithDetails[]>> => {
  const units = await getUnitsWithDetails(buildingId);
  
  const grouped = new Map<string, UnitWithDetails[]>();
  
  units.forEach(unit => {
    const floorKey = unit.floor_name || 'No Floor';
    if (!grouped.has(floorKey)) {
      grouped.set(floorKey, []);
    }
    grouped.get(floorKey)!.push(unit);
  });
  
  return grouped;
};

export default {
  getBuildingStats,
  getUnitsWithDetails,
  getUnitsGroupedByFloor,
};

