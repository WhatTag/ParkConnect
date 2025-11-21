/**
 * Mode Management Types and Constants
 * Defines user modes, features, and permission matrix
 */

/**
 * User Mode Types
 * Defines the three access levels in the app
 */
export type UserMode = 'Resident' | 'Security' | 'Admin';

/**
 * Feature Enum
 * All features that can be controlled by permissions
 */
export enum Feature {
  // Scanning
  SCAN_VEHICLE = 'SCAN_VEHICLE',
  
  // Vehicle Management
  ADD_VEHICLE_OWN = 'ADD_VEHICLE_OWN',
  ADD_VEHICLE_ANY = 'ADD_VEHICLE_ANY',
  VIEW_DIRECTORY = 'VIEW_DIRECTORY',
  EDIT_VEHICLE = 'EDIT_VEHICLE',
  DELETE_VEHICLE = 'DELETE_VEHICLE',
  
  // Communication
  CALL_OWNER = 'CALL_OWNER',
  
  // Visitor Management
  ADD_VISITOR = 'ADD_VISITOR',
  VIEW_VISITORS = 'VIEW_VISITORS',
  DELETE_VISITOR = 'DELETE_VISITOR',
  MARK_VISITOR_EXIT = 'MARK_VISITOR_EXIT',
  VIEW_VISITOR_HISTORY = 'VIEW_VISITOR_HISTORY',
  VIEW_VISITOR_ALERTS = 'VIEW_VISITOR_ALERTS',
  
  // Data & Settings
  EXPORT_DATA = 'EXPORT_DATA',
  CHANGE_SETTINGS = 'CHANGE_SETTINGS',
  CHANGE_PIN = 'CHANGE_PIN',
  CLEAR_DATA = 'CLEAR_DATA',
  
  // Statistics
  VIEW_STATISTICS = 'VIEW_STATISTICS',
  VIEW_ADVANCED_ANALYTICS = 'VIEW_ADVANCED_ANALYTICS',
}

/**
 * Feature Permissions Mapping
 * Maps each UserMode to its allowed features
 */
export type FeaturePermissions = {
  [key in UserMode]: Feature[];
};

/**
 * Feature Permission Matrix
 * Defines which features are available to each mode
 */
export const FEATURE_MATRIX: FeaturePermissions = {
  /**
   * Resident Mode
   * Basic access for apartment residents
   * Can scan vehicles, add their own, view directory, and call owners
   */
  Resident: [
    Feature.SCAN_VEHICLE,
    Feature.ADD_VEHICLE_OWN,
    Feature.VIEW_DIRECTORY,
    Feature.CALL_OWNER,
    Feature.VIEW_STATISTICS,
  ],

  /**
   * Security Mode
   * Enhanced access for security guards
   * All Resident features + visitor management + any vehicle management
   */
  Security: [
    // All Resident features
    Feature.SCAN_VEHICLE,
    Feature.ADD_VEHICLE_OWN,
    Feature.VIEW_DIRECTORY,
    Feature.CALL_OWNER,
    Feature.VIEW_STATISTICS,
    
    // Additional Security features
    Feature.ADD_VEHICLE_ANY,
    Feature.EDIT_VEHICLE,
    Feature.ADD_VISITOR,
    Feature.VIEW_VISITORS,
    Feature.DELETE_VISITOR,
    Feature.MARK_VISITOR_EXIT,
    Feature.VIEW_VISITOR_HISTORY,
    Feature.VIEW_VISITOR_ALERTS,
  ],

  /**
   * Admin Mode
   * Full access for administrators
   * All Security features + data management + settings
   */
  Admin: [
    // All Security features
    Feature.SCAN_VEHICLE,
    Feature.ADD_VEHICLE_OWN,
    Feature.VIEW_DIRECTORY,
    Feature.CALL_OWNER,
    Feature.VIEW_STATISTICS,
    Feature.ADD_VEHICLE_ANY,
    Feature.EDIT_VEHICLE,
    Feature.ADD_VISITOR,
    Feature.VIEW_VISITORS,
    Feature.DELETE_VISITOR,
    Feature.MARK_VISITOR_EXIT,
    Feature.VIEW_VISITOR_HISTORY,
    Feature.VIEW_VISITOR_ALERTS,

    // Additional Admin features
    Feature.DELETE_VEHICLE,
    Feature.EXPORT_DATA,
    Feature.CHANGE_SETTINGS,
    Feature.CHANGE_PIN,
    Feature.CLEAR_DATA,
    Feature.VIEW_ADVANCED_ANALYTICS,
  ],
};

/**
 * Mode Configuration
 * UI configuration for each mode
 */
export interface ModeConfig {
  name: string;
  description: string;
  icon: string;
  color: string;
  features: Feature[];
}

/**
 * Mode Configurations
 * Display information for each mode
 */
export const MODE_CONFIGS: { [key in UserMode]: ModeConfig } = {
  Resident: {
    name: 'Resident',
    description: 'Basic access for apartment residents. Scan vehicles, add your own, and view directory.',
    icon: 'home-account',
    color: '#2196F3', // Blue
    features: FEATURE_MATRIX.Resident,
  },
  
  Security: {
    name: 'Security',
    description: 'Enhanced access for security guards. Manage visitors and all vehicles.',
    icon: 'shield-account',
    color: '#4CAF50', // Green
    features: FEATURE_MATRIX.Security,
  },
  
  Admin: {
    name: 'Admin',
    description: 'Full access for administrators. Manage settings, export data, and control all features.',
    icon: 'shield-lock',
    color: '#FF9800', // Orange
    features: FEATURE_MATRIX.Admin,
  },
};

/**
 * Feature Display Names
 * Human-readable names for features
 */
export const FEATURE_NAMES: { [key in Feature]: string } = {
  [Feature.SCAN_VEHICLE]: 'Scan Vehicle',
  [Feature.ADD_VEHICLE_OWN]: 'Add Own Vehicle',
  [Feature.ADD_VEHICLE_ANY]: 'Add Any Vehicle',
  [Feature.VIEW_DIRECTORY]: 'View Directory',
  [Feature.EDIT_VEHICLE]: 'Edit Vehicle',
  [Feature.DELETE_VEHICLE]: 'Delete Vehicle',
  [Feature.CALL_OWNER]: 'Call Owner',
  [Feature.ADD_VISITOR]: 'Add Visitor',
  [Feature.DELETE_VISITOR]: 'Delete Visitor',
  [Feature.MARK_VISITOR_EXIT]: 'Mark Visitor Exit',
  [Feature.VIEW_VISITOR_HISTORY]: 'View Visitor History',
  [Feature.EXPORT_DATA]: 'Export Data',
  [Feature.CHANGE_SETTINGS]: 'Change Settings',
  [Feature.CHANGE_PIN]: 'Change PIN',
  [Feature.CLEAR_DATA]: 'Clear Data',
  [Feature.VIEW_STATISTICS]: 'View Statistics',
  [Feature.VIEW_ADVANCED_ANALYTICS]: 'View Advanced Analytics',
};

