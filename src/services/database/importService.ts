/**
 * Import Service
 * Handles data import from Excel and CSV formats with validation
 */

import XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { getDatabase } from './db';
import { createBackup } from './exportService';
import {
  validateRequired,
  validatePhoneNumber,
  validateVehicleNumber,
  validateUnitNumber,
  validateOwnerType,
  validateDateTime,
  createValidationError,
} from '../../utils/dataValidation';
import type {
  ImportMode,
  ValidationResult,
  ImportResult,
  ValidationError,
} from '../../types/importExport';

/**
 * Read Excel file and parse data
 */
const readExcelFile = async (filePath: string): Promise<any> => {
  try {
    // Read file as base64
    const fileContent = await RNFS.readFile(filePath, 'base64');
    
    // Parse workbook
    const workbook = XLSX.read(fileContent, { type: 'base64' });
    
    const data: any = {};
    
    // Read each sheet
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      data[sheetName] = jsonData;
    });
    
    return data;
  } catch (error) {
    console.error('❌ Error reading Excel file:', error);
    throw new Error('Failed to read Excel file. Please ensure the file is a valid .xlsx file.');
  }
};

/**
 * Validate residents data
 */
const validateResidents = (residents: any[]): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  residents.forEach((resident, index) => {
    const row = index + 2; // +2 because row 1 is header, array is 0-indexed
    
    // Required fields
    const unitNumberError = validateRequired(resident.unit_number, 'Residents', row, 'unit_number');
    if (unitNumberError) errors.push(unitNumberError);
    
    // Unit number format
    if (resident.unit_number) {
      const formatError = validateUnitNumber(resident.unit_number, 'Residents', row, 'unit_number');
      if (formatError) errors.push(formatError);
    }
    
    // Phone number format (if provided)
    if (resident.owner_phone) {
      const phoneError = validatePhoneNumber(resident.owner_phone, 'Residents', row, 'owner_phone');
      if (phoneError) errors.push(phoneError);
    }
    
    // Building ID should be provided
    if (resident.building_id === undefined || resident.building_id === null) {
      errors.push(createValidationError(
        'error',
        'Residents',
        row,
        'building_id',
        'building_id is required',
        resident.building_id
      ));
    }
  });
  
  return errors;
};

/**
 * Validate vehicles data
 * Updated to match current VEHICLES table schema
 */
const validateVehicles = (vehicles: any[]): ValidationError[] => {
  const errors: ValidationError[] = [];

  vehicles.forEach((vehicle, index) => {
    const row = index + 2;

    // Required fields
    const vehicleNumberError = validateVehicleNumber(vehicle.vehicle_number, 'Vehicles', row, 'vehicle_number');
    if (vehicleNumberError) errors.push(vehicleNumberError);

    const ownerNameError = validateRequired(vehicle.owner_name, 'Vehicles', row, 'owner_name');
    if (ownerNameError) errors.push(ownerNameError);

    const phoneError = validateRequired(vehicle.phone, 'Vehicles', row, 'phone');
    if (phoneError) errors.push(phoneError);

    const apartmentError = validateRequired(vehicle.apartment_number, 'Vehicles', row, 'apartment_number');
    if (apartmentError) errors.push(apartmentError);

    // Validate phone number format
    if (vehicle.phone) {
      const phoneFormatError = validatePhoneNumber(vehicle.phone, 'Vehicles', row, 'phone');
      if (phoneFormatError) errors.push(phoneFormatError);
    }

    // Validate vehicle type
    if (vehicle.vehicle_type && !['2W', '4W'].includes(vehicle.vehicle_type)) {
      errors.push(createValidationError(
        'error',
        'Vehicles',
        row,
        'vehicle_type',
        'vehicle_type must be either "2W" or "4W"',
        vehicle.vehicle_type
      ));
    }

    // Validate category
    if (vehicle.category && !['Owner', 'Visitor', 'Staff'].includes(vehicle.category)) {
      errors.push(createValidationError(
        'error',
        'Vehicles',
        row,
        'category',
        'category must be "Owner", "Visitor", or "Staff"',
        vehicle.category
      ));
    }
  });

  return errors;
};

/**
 * Validate visitors data
 */
const validateVisitors = (visitors: any[]): ValidationError[] => {
  const errors: ValidationError[] = [];

  visitors.forEach((visitor, index) => {
    const row = index + 2;

    // Required fields
    const nameError = validateRequired(visitor.visitor_name, 'Visitors', row, 'visitor_name');
    if (nameError) errors.push(nameError);

    const checkInError = validateRequired(visitor.check_in_time, 'Visitors', row, 'check_in_time');
    if (checkInError) errors.push(checkInError);

    // Validate datetime formats
    if (visitor.check_in_time) {
      const dateError = validateDateTime(visitor.check_in_time, 'Visitors', row, 'check_in_time');
      if (dateError) errors.push(dateError);
    }

    if (visitor.check_out_time) {
      const dateError = validateDateTime(visitor.check_out_time, 'Visitors', row, 'check_out_time');
      if (dateError) errors.push(dateError);

      // Check out time should be after check in time
      if (visitor.check_in_time && visitor.check_out_time) {
        const checkIn = new Date(visitor.check_in_time);
        const checkOut = new Date(visitor.check_out_time);
        if (checkOut <= checkIn) {
          errors.push(createValidationError(
            'error',
            'Visitors',
            row,
            'check_out_time',
            'check_out_time must be after check_in_time',
            visitor.check_out_time
          ));
        }
      }
    }

    // Phone number format
    if (visitor.visitor_phone) {
      const phoneError = validatePhoneNumber(visitor.visitor_phone, 'Visitors', row, 'visitor_phone');
      if (phoneError) errors.push(phoneError);
    }
  });

  return errors;
};

/**
 * Validate staff data
 */
const validateStaff = (staff: any[]): ValidationError[] => {
  const errors: ValidationError[] = [];

  staff.forEach((member, index) => {
    const row = index + 2;

    // Required fields
    const nameError = validateRequired(member.staff_name, 'Staff', row, 'staff_name');
    if (nameError) errors.push(nameError);

    const phoneError = validateRequired(member.staff_phone, 'Staff', row, 'staff_phone');
    if (phoneError) errors.push(phoneError);

    // Phone number format
    if (member.staff_phone) {
      const formatError = validatePhoneNumber(member.staff_phone, 'Staff', row, 'staff_phone');
      if (formatError) errors.push(formatError);
    }
  });

  return errors;
};

/**
 * Validate import file
 */
export const validateImportFile = async (filePath: string): Promise<ValidationResult> => {
  try {
    // Read Excel file
    const data = await readExcelFile(filePath);

    const allErrors: ValidationError[] = [];
    const recordCounts: any = {};

    // Validate each sheet
    if (data.Residents && Array.isArray(data.Residents)) {
      recordCounts.residents = data.Residents.length;
      const errors = validateResidents(data.Residents);
      allErrors.push(...errors);
    }

    if (data.Vehicles && Array.isArray(data.Vehicles)) {
      recordCounts.vehicles = data.Vehicles.length;
      const errors = validateVehicles(data.Vehicles);
      allErrors.push(...errors);
    }

    if (data.Visitors && Array.isArray(data.Visitors)) {
      recordCounts.visitors = data.Visitors.length;
      const errors = validateVisitors(data.Visitors);
      allErrors.push(...errors);
    }

    if (data.Staff && Array.isArray(data.Staff)) {
      recordCounts.staff = data.Staff.length;
      const errors = validateStaff(data.Staff);
      allErrors.push(...errors);
    }

    // Separate errors and warnings
    const errors = allErrors.filter(e => e.severity === 'error');
    const warnings = allErrors.filter(e => e.severity === 'warning');

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      recordCounts,
    };
  } catch (error: any) {
    console.error('❌ Error validating import file:', error);
    return {
      isValid: false,
      errors: [{
        severity: 'error',
        table: 'File',
        row: 0,
        field: 'file',
        message: error.message || 'Failed to validate file',
      }],
      warnings: [],
      recordCounts: {},
    };
  }
};

/**
 * Import residents data (Merge mode)
 */
const importResidents = async (
  db: any,
  residents: any[],
  mode: ImportMode
): Promise<{ imported: number; updated: number; skipped: number; errors: ValidationError[] }> => {
  let imported = 0;
  let updated = 0;
  let skipped = 0;
  const errors: ValidationError[] = [];

  for (let i = 0; i < residents.length; i++) {
    const resident = residents[i];
    const row = i + 2;

    try {
      // Check if unit exists
      const existingResult = await db.executeSql(
        'SELECT * FROM UNITS WHERE building_id = ? AND unit_number = ?',
        [resident.building_id, resident.unit_number]
      );

      if (existingResult[0].rows.length > 0) {
        const existing = existingResult[0].rows.item(0);

        if (mode === 'Append') {
          // Skip existing records in Append mode
          skipped++;
          continue;
        }

        // Merge mode - update existing
        await db.executeSql(
          `UPDATE UNITS SET
            owner_name = ?,
            owner_phone = ?,
            is_occupied = ?
          WHERE id = ?`,
          [
            resident.owner_name || null,
            resident.owner_phone || null,
            resident.is_occupied ? 1 : 0,
            existing.id,
          ]
        );
        updated++;
      } else {
        // Insert new unit
        await db.executeSql(
          `INSERT INTO UNITS (
            building_id, floor_id, unit_number, unit_type,
            is_occupied, owner_name, owner_phone
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            resident.building_id,
            resident.floor_id || null,
            resident.unit_number,
            resident.unit_type || 'Residential',
            resident.is_occupied ? 1 : 0,
            resident.owner_name || null,
            resident.owner_phone || null,
          ]
        );
        imported++;
      }
    } catch (error: any) {
      console.error(`❌ Error importing resident row ${row}:`, error);
      errors.push(createValidationError(
        'error',
        'Residents',
        row,
        'import',
        error.message || 'Failed to import resident',
        resident
      ));
    }
  }

  return { imported, updated, skipped, errors };
};

/**
 * Import vehicles data (Merge mode)
 * Updated to match current VEHICLES table schema
 */
const importVehicles = async (
  db: any,
  vehicles: any[],
  mode: ImportMode
): Promise<{ imported: number; updated: number; skipped: number; errors: ValidationError[] }> => {
  let imported = 0;
  let updated = 0;
  let skipped = 0;
  const errors: ValidationError[] = [];

  for (let i = 0; i < vehicles.length; i++) {
    const vehicle = vehicles[i];
    const row = i + 2;

    try {
      // Validate required fields
      if (!vehicle.vehicle_number || !vehicle.owner_name || !vehicle.phone || !vehicle.apartment_number) {
        errors.push(createValidationError(
          'error',
          'Vehicles',
          row,
          'required_fields',
          'Missing required fields: vehicle_number, owner_name, phone, or apartment_number',
          vehicle
        ));
        continue;
      }

      // Check if vehicle exists
      const existingResult = await db.executeSql(
        'SELECT * FROM VEHICLES WHERE vehicle_number = ?',
        [vehicle.vehicle_number.toUpperCase()]
      );

      if (existingResult[0].rows.length > 0) {
        const existing = existingResult[0].rows.item(0);

        if (mode === 'Append') {
          skipped++;
          continue;
        }

        // Merge mode - update existing vehicle
        await db.executeSql(
          `UPDATE VEHICLES SET
            owner_name = ?,
            phone = ?,
            apartment_number = ?,
            vehicle_type = ?,
            category = ?,
            visiting_unit_id = ?,
            staff_id = ?,
            notes = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
          [
            vehicle.owner_name,
            vehicle.phone,
            vehicle.apartment_number,
            vehicle.vehicle_type || '4W',
            vehicle.category || 'Owner',
            vehicle.visiting_unit_id || null,
            vehicle.staff_id || null,
            vehicle.notes || null,
            existing.id,
          ]
        );
        updated++;
      } else {
        // Insert new vehicle
        await db.executeSql(
          `INSERT INTO VEHICLES (
            vehicle_number, owner_name, phone, apartment_number,
            vehicle_type, category, visiting_unit_id, staff_id, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            vehicle.vehicle_number.toUpperCase(),
            vehicle.owner_name,
            vehicle.phone,
            vehicle.apartment_number,
            vehicle.vehicle_type || '4W',
            vehicle.category || 'Owner',
            vehicle.visiting_unit_id || null,
            vehicle.staff_id || null,
            vehicle.notes || null,
          ]
        );
        imported++;
      }
    } catch (error: any) {
      console.error(`❌ Error importing vehicle row ${row}:`, error);
      errors.push(createValidationError(
        'error',
        'Vehicles',
        row,
        'import',
        error.message || 'Failed to import vehicle',
        vehicle
      ));
    }
  }

  return { imported, updated, skipped, errors };
};

/**
 * Import data from Excel file
 */
export const importFromExcel = async (
  filePath: string,
  mode: ImportMode,
  onProgress?: (progress: number, message: string) => void
): Promise<ImportResult> => {
  const db = await getDatabase();

  let backupPath: string | undefined;
  let totalImported = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;
  const allErrors: ValidationError[] = [];

  try {
    // Create backup if Replace mode
    if (mode === 'Replace') {
      onProgress?.(5, 'Creating backup...');
      backupPath = await createBackup();
      console.log('✅ Backup created:', backupPath);
    }

    // Read Excel file
    onProgress?.(10, 'Reading import file...');
    const data = await readExcelFile(filePath);

    // Begin transaction
    onProgress?.(15, 'Starting import...');
    await db.executeSql('BEGIN TRANSACTION');

    try {
      // If Replace mode, clear existing data
      if (mode === 'Replace') {
        onProgress?.(20, 'Clearing existing data...');
        await db.executeSql('DELETE FROM VISITORS');
        await db.executeSql('DELETE FROM VEHICLES');
        await db.executeSql('DELETE FROM STAFF');
        await db.executeSql('UPDATE UNITS SET is_occupied = 0, owner_name = NULL, owner_phone = NULL');
      }

      // Import residents
      if (data.Residents && Array.isArray(data.Residents) && data.Residents.length > 0) {
        onProgress?.(30, `Importing ${data.Residents.length} residents...`);
        const result = await importResidents(db, data.Residents, mode);
        totalImported += result.imported;
        totalUpdated += result.updated;
        totalSkipped += result.skipped;
        allErrors.push(...result.errors);
      }

      // Import vehicles
      if (data.Vehicles && Array.isArray(data.Vehicles) && data.Vehicles.length > 0) {
        onProgress?.(60, `Importing ${data.Vehicles.length} vehicles...`);
        const result = await importVehicles(db, data.Vehicles, mode);
        totalImported += result.imported;
        totalUpdated += result.updated;
        totalSkipped += result.skipped;
        allErrors.push(...result.errors);
      }

      // Commit transaction
      onProgress?.(95, 'Finalizing import...');
      await db.executeSql('COMMIT');

      onProgress?.(100, 'Import complete!');

      console.log('✅ Import successful:', {
        imported: totalImported,
        updated: totalUpdated,
        skipped: totalSkipped,
        errors: allErrors.length,
      });

      return {
        success: true,
        imported: totalImported,
        updated: totalUpdated,
        skipped: totalSkipped,
        failed: allErrors.length,
        errors: allErrors,
        backupPath,
      };
    } catch (error: any) {
      // Rollback on error
      console.error('❌ Import failed, rolling back:', error);
      await db.executeSql('ROLLBACK');
      throw error;
    }
  } catch (error: any) {
    console.error('❌ Error during import:', error);

    return {
      success: false,
      imported: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
      errors: [{
        severity: 'error',
        table: 'Import',
        row: 0,
        field: 'import',
        message: error.message || 'Import failed',
      }],
      backupPath,
    };
  }
};

export default {
  validateImportFile,
  importFromExcel,
  createBackup,
};

