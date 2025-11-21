/**
 * Export Service
 * Handles data export to Excel and CSV formats
 */

import XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { getDatabase } from './db';
import type {
  ExportScope,
  ExportFormat,
  ExportMetadata,
  ExportOptions,
  ResidentExportData,
  VehicleExportData,
  VisitorExportData,
  StaffExportData,
} from '../../types/importExport';

/**
 * Generate export metadata
 */
export const generateMetadata = async (scope: ExportScope, format: ExportFormat): Promise<ExportMetadata> => {
  const db = await getDatabase();
  const now = new Date();
  
  const metadata: ExportMetadata = {
    exportDate: now.toISOString().split('T')[0],
    exportTime: now.toTimeString().split(' ')[0],
    appVersion: '39.0',
    exportScope: scope,
    exportFormat: format,
    recordCounts: {},
  };

  try {
    // Get record counts based on scope
    if (scope === 'Full' || scope === 'Residents') {
      const residentsResult = await db.executeSql(
        'SELECT COUNT(*) as count FROM UNITS WHERE is_occupied = 1'
      );
      metadata.recordCounts.residents = residentsResult[0].rows.item(0).count;
    }

    if (scope === 'Full' || scope === 'Vehicles') {
      const vehiclesResult = await db.executeSql('SELECT COUNT(*) as count FROM VEHICLES');
      metadata.recordCounts.vehicles = vehiclesResult[0].rows.item(0).count;
    }

    if (scope === 'Full' || scope === 'Visitors') {
      // Count visit logs (visitor entries)
      const visitorsResult = await db.executeSql('SELECT COUNT(*) as count FROM VISIT_LOG');
      metadata.recordCounts.visitors = visitorsResult[0].rows.item(0).count;
    }

    if (scope === 'Full' || scope === 'Staff') {
      const staffResult = await db.executeSql('SELECT COUNT(*) as count FROM STAFF');
      metadata.recordCounts.staff = staffResult[0].rows.item(0).count;
    }

    if (scope === 'Full') {
      const buildingsResult = await db.executeSql('SELECT COUNT(*) as count FROM BUILDINGS');
      metadata.recordCounts.buildings = buildingsResult[0].rows.item(0).count;

      const floorsResult = await db.executeSql('SELECT COUNT(*) as count FROM FLOORS');
      metadata.recordCounts.floors = floorsResult[0].rows.item(0).count;

      const unitsResult = await db.executeSql('SELECT COUNT(*) as count FROM UNITS');
      metadata.recordCounts.units = unitsResult[0].rows.item(0).count;

      const commonAreasResult = await db.executeSql('SELECT COUNT(*) as count FROM COMMON_AREAS');
      metadata.recordCounts.commonAreas = commonAreasResult[0].rows.item(0).count;
    }
  } catch (error) {
    console.error('❌ Error generating metadata:', error);
  }

  return metadata;
};

/**
 * Get residents data with computed fields
 */
const getResidentsData = async (): Promise<ResidentExportData[]> => {
  const db = await getDatabase();
  
  const result = await db.executeSql(`
    SELECT 
      u.id,
      u.building_id,
      b.name as building_name,
      u.floor_id,
      f.floor_name,
      u.unit_number,
      u.unit_type,
      u.is_occupied,
      u.owner_name,
      u.owner_phone,
      u.created_at
    FROM UNITS u
    INNER JOIN BUILDINGS b ON u.building_id = b.id
    LEFT JOIN FLOORS f ON u.floor_id = f.id
    WHERE u.is_occupied = 1
    ORDER BY u.unit_number
  `);

  const residents: ResidentExportData[] = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    residents.push(result[0].rows.item(i));
  }
  
  return residents;
};

/**
 * Get vehicles data with computed fields
 * Maps current database schema to export format
 */
const getVehiclesData = async (): Promise<VehicleExportData[]> => {
  const db = await getDatabase();

  const result = await db.executeSql(`
    SELECT
      v.id,
      v.vehicle_number,
      v.owner_name,
      v.phone,
      v.apartment_number,
      v.vehicle_type,
      v.category,
      v.visiting_unit_id,
      v.staff_id,
      v.notes,
      v.created_at,
      v.updated_at,
      CASE
        WHEN v.visiting_unit_id IS NOT NULL THEN u.unit_number
        ELSE v.apartment_number
      END as unit_number
    FROM VEHICLES v
    LEFT JOIN UNITS u ON v.visiting_unit_id = u.id
    ORDER BY v.vehicle_number
  `);

  const vehicles: VehicleExportData[] = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    vehicles.push(result[0].rows.item(i));
  }

  return vehicles;
};

/**
 * Get visit logs data with vehicle and unit information
 * Note: The app doesn't have a separate VISITORS table.
 * Visitors are tracked as VEHICLES with category='Visitor' and VISIT_LOG entries.
 */
const getVisitorsData = async (): Promise<VisitorExportData[]> => {
  const db = await getDatabase();

  const result = await db.executeSql(`
    SELECT
      vl.id,
      vl.vehicle_id,
      vl.entry_time,
      vl.exit_time,
      v.vehicle_number,
      v.owner_name as visitor_name,
      v.phone as visitor_phone,
      v.visiting_unit_id as host_unit_id,
      u.unit_number as host_unit_number,
      u.owner_name as host_name,
      v.notes as purpose
    FROM VISIT_LOG vl
    INNER JOIN VEHICLES v ON vl.vehicle_id = v.id
    LEFT JOIN UNITS u ON v.visiting_unit_id = u.id
    WHERE v.category = 'Visitor'
    ORDER BY vl.entry_time DESC
  `);

  const visitors: VisitorExportData[] = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    visitors.push(result[0].rows.item(i));
  }

  return visitors;
};

/**
 * Get staff data with computed fields
 * Fixed to match actual STAFF table schema (name, phone, role, not staff_name, staff_phone, staff_role)
 */
const getStaffData = async (): Promise<StaffExportData[]> => {
  const db = await getDatabase();

  const result = await db.executeSql(`
    SELECT
      s.id,
      s.name as staff_name,
      s.phone as staff_phone,
      s.role as staff_role,
      s.common_area_id,
      ca.name as common_area_name,
      s.notes,
      s.created_at,
      s.updated_at
    FROM STAFF s
    LEFT JOIN COMMON_AREAS ca ON s.common_area_id = ca.id
    ORDER BY s.name
  `);

  const staff: StaffExportData[] = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    staff.push(result[0].rows.item(i));
  }

  return staff;
};

/**
 * Get all units data (for Full export)
 */
const getAllUnitsData = async () => {
  const db = await getDatabase();

  const result = await db.executeSql(`
    SELECT
      u.id,
      u.building_id,
      b.name as building_name,
      u.floor_id,
      f.floor_name,
      u.unit_number,
      u.unit_type,
      u.is_occupied,
      u.owner_name,
      u.owner_phone,
      u.created_at
    FROM UNITS u
    INNER JOIN BUILDINGS b ON u.building_id = b.id
    LEFT JOIN FLOORS f ON u.floor_id = f.id
    ORDER BY u.unit_number
  `);

  const units = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    units.push(result[0].rows.item(i));
  }

  return units;
};

/**
 * Get buildings data
 */
const getBuildingsData = async () => {
  const db = await getDatabase();
  const result = await db.executeSql('SELECT * FROM BUILDINGS ORDER BY name');

  const buildings = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    buildings.push(result[0].rows.item(i));
  }

  return buildings;
};

/**
 * Get floors data
 */
const getFloorsData = async () => {
  const db = await getDatabase();
  const result = await db.executeSql(`
    SELECT f.*, b.name as building_name
    FROM FLOORS f
    INNER JOIN BUILDINGS b ON f.building_id = b.id
    ORDER BY b.name, f.floor_number
  `);

  const floors = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    floors.push(result[0].rows.item(i));
  }

  return floors;
};

/**
 * Get common areas data
 */
const getCommonAreasData = async () => {
  const db = await getDatabase();
  const result = await db.executeSql('SELECT * FROM COMMON_AREAS ORDER BY name');

  const commonAreas = [];
  for (let i = 0; i < result[0].rows.length; i++) {
    commonAreas.push(result[0].rows.item(i));
  }

  return commonAreas;
};

/**
 * Export data to Excel format
 */
export const exportToExcel = async (
  scope: ExportScope,
  onProgress?: (progress: number, message: string) => void
): Promise<string> => {
  try {
    onProgress?.(10, 'Generating metadata...');
    const metadata = await generateMetadata(scope, 'Excel');

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Add metadata sheet
    onProgress?.(20, 'Adding metadata...');
    const metadataSheet = XLSX.utils.json_to_sheet([
      { Field: 'Export Date', Value: metadata.exportDate },
      { Field: 'Export Time', Value: metadata.exportTime },
      { Field: 'App Version', Value: metadata.appVersion },
      { Field: 'Export Scope', Value: metadata.exportScope },
      { Field: 'Export Format', Value: metadata.exportFormat },
      { Field: 'Total Residents', Value: metadata.recordCounts.residents || 0 },
      { Field: 'Total Vehicles', Value: metadata.recordCounts.vehicles || 0 },
      { Field: 'Total Visitors', Value: metadata.recordCounts.visitors || 0 },
      { Field: 'Total Staff', Value: metadata.recordCounts.staff || 0 },
    ]);
    XLSX.utils.book_append_sheet(workbook, metadataSheet, 'Metadata');

    // Export based on scope
    if (scope === 'Full' || scope === 'Residents') {
      onProgress?.(30, 'Exporting residents...');
      const residents = await getResidentsData();
      if (residents.length > 0) {
        const residentsSheet = XLSX.utils.json_to_sheet(residents);
        XLSX.utils.book_append_sheet(workbook, residentsSheet, 'Residents');
      }
    }

    if (scope === 'Full' || scope === 'Vehicles') {
      onProgress?.(45, 'Exporting vehicles...');
      const vehicles = await getVehiclesData();
      if (vehicles.length > 0) {
        const vehiclesSheet = XLSX.utils.json_to_sheet(vehicles);
        XLSX.utils.book_append_sheet(workbook, vehiclesSheet, 'Vehicles');
      }
    }

    if (scope === 'Full' || scope === 'Visitors') {
      onProgress?.(60, 'Exporting visitors...');
      const visitors = await getVisitorsData();
      if (visitors.length > 0) {
        const visitorsSheet = XLSX.utils.json_to_sheet(visitors);
        XLSX.utils.book_append_sheet(workbook, visitorsSheet, 'Visitors');
      }
    }

    if (scope === 'Full' || scope === 'Staff') {
      onProgress?.(75, 'Exporting staff...');
      const staff = await getStaffData();
      if (staff.length > 0) {
        const staffSheet = XLSX.utils.json_to_sheet(staff);
        XLSX.utils.book_append_sheet(workbook, staffSheet, 'Staff');
      }
    }

    // For Full export, include all tables
    if (scope === 'Full') {
      onProgress?.(80, 'Exporting buildings...');
      const buildings = await getBuildingsData();
      if (buildings.length > 0) {
        const buildingsSheet = XLSX.utils.json_to_sheet(buildings);
        XLSX.utils.book_append_sheet(workbook, buildingsSheet, 'Buildings');
      }

      onProgress?.(85, 'Exporting floors...');
      const floors = await getFloorsData();
      if (floors.length > 0) {
        const floorsSheet = XLSX.utils.json_to_sheet(floors);
        XLSX.utils.book_append_sheet(workbook, floorsSheet, 'Floors');
      }

      onProgress?.(88, 'Exporting all units...');
      const units = await getAllUnitsData();
      if (units.length > 0) {
        const unitsSheet = XLSX.utils.json_to_sheet(units);
        XLSX.utils.book_append_sheet(workbook, unitsSheet, 'Units');
      }

      onProgress?.(92, 'Exporting common areas...');
      const commonAreas = await getCommonAreasData();
      if (commonAreas.length > 0) {
        const commonAreasSheet = XLSX.utils.json_to_sheet(commonAreas);
        XLSX.utils.book_append_sheet(workbook, commonAreasSheet, 'Common Areas');
      }
    }

    // Generate file name
    const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').split('.')[0];
    const fileName = `ParkConnect_Export_${scope}_${timestamp}.xlsx`;

    // Create directory if it doesn't exist
    const exportDir = `${RNFS.DownloadDirectoryPath}/ParkConnect`;
    const dirExists = await RNFS.exists(exportDir);
    if (!dirExists) {
      await RNFS.mkdir(exportDir);
    }

    const filePath = `${exportDir}/${fileName}`;

    // Write workbook to file
    onProgress?.(95, 'Writing file...');
    const wbout = XLSX.write(workbook, { type: 'binary', bookType: 'xlsx' });

    // Convert binary string to base64
    const base64 = btoa(wbout);
    await RNFS.writeFile(filePath, base64, 'base64');

    onProgress?.(100, 'Export complete!');
    console.log('✅ Export successful:', filePath);

    return filePath;
  } catch (error) {
    console.error('❌ Error exporting to Excel:', error);
    throw error;
  }
};

/**
 * Create backup before import (same as Full export)
 */
export const createBackup = async (): Promise<string> => {
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').split('.')[0];
  const fileName = `ParkConnect_Backup_BeforeImport_${timestamp}.xlsx`;

  return exportToExcel('Full');
};

export default {
  generateMetadata,
  exportToExcel,
  createBackup,
};

