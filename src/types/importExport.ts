/**
 * Import/Export Types
 * TypeScript types for data export and import functionality
 */

/**
 * Export scope options
 */
export type ExportScope = 
  | 'Full'           // All tables
  | 'Residents'      // Only occupied units
  | 'Vehicles'       // Only vehicles
  | 'Visitors'       // Only visitors
  | 'Staff';         // Only staff

/**
 * Export format options
 */
export type ExportFormat = 'Excel' | 'CSV';

/**
 * Import mode options
 */
export type ImportMode = 
  | 'Merge'    // Add new + update existing
  | 'Append'   // Only add new, skip existing
  | 'Replace'; // Delete all + import fresh

/**
 * Export metadata
 */
export interface ExportMetadata {
  exportDate: string;
  exportTime: string;
  appVersion: string;
  exportScope: ExportScope;
  exportFormat: ExportFormat;
  recordCounts: {
    buildings?: number;
    floors?: number;
    units?: number;
    residents?: number;
    vehicles?: number;
    visitors?: number;
    staff?: number;
    commonAreas?: number;
  };
}

/**
 * Validation error severity
 */
export type ValidationSeverity = 'error' | 'warning' | 'info';

/**
 * Validation error
 */
export interface ValidationError {
  severity: ValidationSeverity;
  table: string;
  row: number;
  field: string;
  message: string;
  value?: any;
}

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  recordCounts: {
    residents?: number;
    vehicles?: number;
    visitors?: number;
    staff?: number;
  };
}

/**
 * Import result
 */
export interface ImportResult {
  success: boolean;
  imported: number;
  updated: number;
  skipped: number;
  failed: number;
  errors: ValidationError[];
  backupPath?: string;
}

/**
 * Import conflict
 */
export interface ImportConflict {
  table: string;
  row: number;
  existingRecord: any;
  newRecord: any;
  conflictField: string;
}

/**
 * Import conflict resolution
 */
export type ConflictResolution = 'skip' | 'update' | 'replace';

/**
 * Export options
 */
export interface ExportOptions {
  scope: ExportScope;
  format: ExportFormat;
  includeMetadata?: boolean;
}

/**
 * Import options
 */
export interface ImportOptions {
  mode: ImportMode;
  createBackup?: boolean;
  conflictResolution?: ConflictResolution;
  applyToAll?: boolean;
}

/**
 * Resident export data (with computed fields)
 */
export interface ResidentExportData {
  id: number;
  building_id: number;
  building_name?: string;
  floor_id: number | null;
  floor_name?: string;
  unit_number: string;
  unit_type: string;
  is_occupied: number;
  owner_name: string | null;
  owner_phone: string | null;
  created_at: string;
}

/**
 * Vehicle export data (with computed fields)
 * Matches current VEHICLES table schema
 */
export interface VehicleExportData {
  id: number;
  vehicle_number: string;
  owner_name: string;
  phone: string;
  apartment_number: string;
  vehicle_type: string;
  category: string;
  visiting_unit_id: number | null;
  staff_id: number | null;
  notes: string | null;
  unit_number?: string; // Computed field
  created_at: string;
  updated_at: string;
}

/**
 * Visitor export data (with computed fields)
 * Note: Visitors are tracked as VISIT_LOG entries with VEHICLES (category='Visitor')
 */
export interface VisitorExportData {
  id: number; // VISIT_LOG.id
  vehicle_id: number;
  entry_time: string; // VISIT_LOG.entry_time (was check_in_time)
  exit_time: string | null; // VISIT_LOG.exit_time (was check_out_time)
  vehicle_number: string;
  visitor_name: string; // VEHICLES.owner_name
  visitor_phone: string; // VEHICLES.phone
  host_unit_id: number | null; // VEHICLES.visiting_unit_id
  host_unit_number?: string; // UNITS.unit_number
  host_name?: string; // UNITS.owner_name
  purpose: string | null; // VEHICLES.notes
}

/**
 * Staff export data (with computed fields)
 */
export interface StaffExportData {
  id: number;
  staff_name: string; // STAFF.name (aliased)
  staff_phone: string; // STAFF.phone (aliased)
  staff_role: string; // STAFF.role (aliased)
  common_area_id: number | null;
  common_area_name?: string;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

