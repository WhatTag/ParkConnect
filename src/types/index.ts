/**
 * ParkConnect+ TypeScript Type Definitions
 * Strict typing for all data models and interfaces
 */

// ============================================
// DATABASE MODELS
// ============================================

export type VehicleType = '2W' | '4W';
export type VehicleCategory = 'Owner' | 'Visitor' | 'Staff';
export type BuildingType = 'Apartment' | 'Villa';
export type CommonAreaType = 'Office' | 'CommunityHall' | 'WatchmanRoom';
export type StaffRole = 'Security' | 'Maintenance' | 'Housekeeping' | 'Other';

// Re-export mode types from modes.ts
export type { UserMode, ModeConfig, FeaturePermissions } from './modes';
export { Feature, FEATURE_MATRIX, MODE_CONFIGS, FEATURE_NAMES } from './modes';

// Re-export alert types from alerts.ts
export type { VisitorAlert, AlertType, AlertSeverity, AlertConfig } from './alerts';
export { DEFAULT_ALERT_CONFIG } from './alerts';

export interface Vehicle {
  id: number;
  vehicle_number: string;
  owner_name: string;
  phone: string;
  apartment_number: string;
  vehicle_type: VehicleType;
  category: VehicleCategory;
  visiting_unit_id?: number;
  staff_id?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VehicleInput {
  vehicle_number: string;
  owner_name: string;
  phone: string;
  apartment_number: string;
  vehicle_type: VehicleType;
  category: VehicleCategory;
  visiting_unit_id?: number;
  staff_id?: number;
  notes?: string;
}

export interface VisitLog {
  id: number;
  vehicle_id: number;
  entry_time: string;
  exit_time?: string;
}

export interface VisitLogInput {
  vehicle_id: number;
  entry_time?: string;
}

export interface Setting {
  key: string;
  value: string;
}

export interface Building {
  id: number;
  name: string;
  type: BuildingType;
  description?: string;
  created_at: string;
}

export interface BuildingInput {
  name: string;
  type: BuildingType;
  description?: string;
}

export interface Floor {
  id: number;
  building_id: number;
  floor_number: number;
  floor_name: string;
  created_at: string;
}

export interface FloorInput {
  building_id: number;
  floor_number: number;
  floor_name: string;
}

export interface Unit {
  id: number;
  building_id: number;
  floor_id?: number;
  unit_number: string;
  unit_type?: string;
  is_occupied: boolean;
  owner_name?: string;
  owner_phone?: string;
  created_at: string;
}

export interface UnitInput {
  building_id: number;
  floor_id?: number;
  unit_number: string;
  unit_type?: string;
  is_occupied?: boolean;
  owner_name?: string;
  owner_phone?: string;
}

export interface CommonArea {
  id: number;
  name: string;
  type: CommonAreaType;
  description?: string;
  created_at: string;
}

export interface CommonAreaInput {
  name: string;
  type: CommonAreaType;
  description?: string;
}

export interface Staff {
  id: number;
  name: string;
  phone: string;
  role: StaffRole;
  common_area_id?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface StaffInput {
  name: string;
  phone: string;
  role: StaffRole;
  common_area_id?: number;
  notes?: string;
}

// ============================================
// EXTENDED MODELS (WITH JOINS)
// ============================================

export interface VehicleWithVisit extends Vehicle {
  visit_id?: number;
  entry_time?: string;
  exit_time?: string;
}

export interface VisitorWithVehicle extends VisitLog {
  vehicle: Vehicle;
}

// Visitor with contact information
export interface VisitorWithContact extends Vehicle {
  visit_id?: number;
  entry_time?: string;
  exit_time?: string;
  // Unit owner contact info (if visitor is linked to a unit)
  unit_owner_name?: string;
  unit_owner_phone?: string;
  unit_number?: string;
}

// Contact information
export interface ContactInfo {
  name: string;
  phone: string;
  label: string; // e.g., "Visitor", "Unit Owner"
}

// ============================================
// SEARCH & FILTER
// ============================================

export interface VehicleSearchParams {
  query?: string;
  category?: VehicleCategory;
  vehicle_type?: VehicleType;
  limit?: number;
  offset?: number;
}

export interface VehicleStats {
  totalVehicles: number;
  totalOwners: number;
  totalVisitors: number;
  activeVisitors: number;
  twoWheelers: number;
  fourWheelers: number;
}

// ============================================
// NAVIGATION TYPES
// ============================================

export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Scan: undefined;
  VehicleDetails: { vehicleNumber?: string; vehicleId?: number };
  AddVehicle: { vehicleNumber?: string; vehicleId?: number };
  EditVehicle: { vehicleId: number };
  Directory: undefined;
  Visitors: undefined;
  Settings: undefined;
  RecordNotFound: { vehicleNumber: string };
};

// ============================================
// COMPONENT PROPS
// ============================================

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outlined' | 'text';
  size?: 'small' | 'medium' | 'large';
  icon?: string;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: object;
}

export interface InputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  leftIcon?: string;
  rightIcon?: string;
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  editable?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onBlur?: () => void;
  style?: any;
}

// ============================================
// VALIDATION
// ============================================

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export interface FormErrors {
  vehicle_number?: string;
  owner_name?: string;
  phone?: string;
  apartment_number?: string;
  vehicle_type?: string;
  category?: string;
}

// ============================================
// OCR RESULTS
// ============================================

export interface OCRResult {
  text: string;
  confidence: number;
  blocks: OCRBlock[];
}

export interface OCRBlock {
  text: string;
  boundingBox: BoundingBox;
  confidence: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

