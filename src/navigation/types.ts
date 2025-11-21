/**
 * Navigation Types - Type-safe React Navigation
 * Defines all screen params and navigation/route types
 */

import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type { Vehicle, Unit } from '../types';

/**
 * Root Stack Parameter List
 * Defines all screens and their required/optional parameters
 */
export type RootStackParamList = {
  // Splash Screen - Initial loading screen
  Splash: undefined;

  // Home Screen - Main dashboard
  Home: undefined;

  // Scan Screen - OCR camera for license plate scanning
  Scan: undefined;

  // Vehicle Details Screen - Display full vehicle information
  VehicleDetails: {
    vehicleId?: number;      // Vehicle ID to fetch from database
    vehicle?: Vehicle;       // Or pass vehicle object directly
  };

  // Add/Edit Vehicle Screen - Form for adding or editing vehicle
  AddVehicle: {
    vehicle?: Vehicle;       // If editing, pass existing vehicle
    mode: 'add' | 'edit';   // Determines form behavior
    scannedNumber?: string;  // Pre-fill vehicle number from OCR
  };

  // Directory Screen - List all vehicles with search/filter
  Directory: undefined;

  // Visitor Screen - Manage active visitors
  Visitor: undefined;

  // Alerts Screen - View visitor alerts
  Alerts: undefined;

  // Settings Screen - App settings and admin functions
  Settings: undefined;

  // Change PIN Screen - Change admin PIN
  ChangePin: undefined;

  // Record Not Found Screen - When scanned vehicle doesn't exist
  RecordNotFound: {
    scannedNumber: string;   // The scanned license plate number
  };

  // Resident Management Screens
  ResidentList: undefined;

  ResidentDetails: {
    residentId: number;      // Unit ID
    resident?: Unit;         // Or pass resident/unit object directly
  };

  AddResident: {
    resident?: Unit;         // If editing, pass existing resident
    mode: 'add' | 'edit';   // Determines form behavior
    unitNumber?: string;     // Pre-filled unit number from layout
  };

  ResidentVehicles: {
    residentId: number;      // Unit ID
    unitNumber: string;      // Unit number for display
    residentName?: string;   // Resident name for display
  };

  // Property Layout Screens
  PropertyLayout: undefined;

  BlockDetails: {
    buildingId: number;      // Building ID
    buildingName: string;    // Building name for display
    buildingType: 'Apartment' | 'Villa';  // Building type
  };

  // Staff Management Screens
  StaffList: {
    commonAreaId?: number;   // Optional: filter by common area
    commonAreaName?: string; // Common area name for display
  };

  StaffDetails: {
    staffId: number;         // Staff ID
  };

  AddStaff: {
    staff?: any;             // If editing, pass existing staff
    mode: 'add' | 'edit';    // Determines form behavior
    commonAreaId?: number;   // Pre-select common area
  };

  // Data Export/Import Screens
  ExportData: undefined;
  ImportData: undefined;
};

/**
 * Navigation Prop Types for each screen
 * Use these in screen components: NavigationProp<'ScreenName'>
 */
export type SplashScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;
export type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;
export type ScanScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Scan'>;
export type VehicleDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'VehicleDetails'>;
export type AddVehicleScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddVehicle'>;
export type DirectoryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Directory'>;
export type VisitorScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Visitor'>;
export type AlertsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Alerts'>;
export type SettingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Settings'>;
export type ChangePinScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ChangePin'>;
export type RecordNotFoundScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RecordNotFound'>;
export type ResidentListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ResidentList'>;
export type ResidentDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ResidentDetails'>;
export type AddResidentScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddResident'>;
export type ResidentVehiclesScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ResidentVehicles'>;
export type PropertyLayoutScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PropertyLayout'>;
export type BlockDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BlockDetails'>;
export type StaffListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'StaffList'>;
export type StaffDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'StaffDetails'>;
export type AddStaffScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddStaff'>;
export type ExportDataScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ExportData'>;
export type ImportDataScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ImportData'>;

/**
 * Route Prop Types for each screen
 * Use these to access route params: RouteProp<'ScreenName'>
 */
export type SplashScreenRouteProp = RouteProp<RootStackParamList, 'Splash'>;
export type HomeScreenRouteProp = RouteProp<RootStackParamList, 'Home'>;
export type ScanScreenRouteProp = RouteProp<RootStackParamList, 'Scan'>;
export type VehicleDetailsScreenRouteProp = RouteProp<RootStackParamList, 'VehicleDetails'>;
export type AddVehicleScreenRouteProp = RouteProp<RootStackParamList, 'AddVehicle'>;
export type DirectoryScreenRouteProp = RouteProp<RootStackParamList, 'Directory'>;
export type VisitorScreenRouteProp = RouteProp<RootStackParamList, 'Visitor'>;
export type AlertsScreenRouteProp = RouteProp<RootStackParamList, 'Alerts'>;
export type SettingsScreenRouteProp = RouteProp<RootStackParamList, 'Settings'>;
export type ChangePinScreenRouteProp = RouteProp<RootStackParamList, 'ChangePin'>;
export type RecordNotFoundScreenRouteProp = RouteProp<RootStackParamList, 'RecordNotFound'>;
export type ResidentListScreenRouteProp = RouteProp<RootStackParamList, 'ResidentList'>;
export type ResidentDetailsScreenRouteProp = RouteProp<RootStackParamList, 'ResidentDetails'>;
export type AddResidentScreenRouteProp = RouteProp<RootStackParamList, 'AddResident'>;
export type ResidentVehiclesScreenRouteProp = RouteProp<RootStackParamList, 'ResidentVehicles'>;
export type PropertyLayoutScreenRouteProp = RouteProp<RootStackParamList, 'PropertyLayout'>;
export type BlockDetailsScreenRouteProp = RouteProp<RootStackParamList, 'BlockDetails'>;
export type StaffListScreenRouteProp = RouteProp<RootStackParamList, 'StaffList'>;
export type StaffDetailsScreenRouteProp = RouteProp<RootStackParamList, 'StaffDetails'>;
export type AddStaffScreenRouteProp = RouteProp<RootStackParamList, 'AddStaff'>;
export type ExportDataScreenRouteProp = RouteProp<RootStackParamList, 'ExportData'>;
export type ImportDataScreenRouteProp = RouteProp<RootStackParamList, 'ImportData'>;

/**
 * Combined Screen Props
 * Use these when you need both navigation and route props
 */
export type SplashScreenProps = {
  navigation: SplashScreenNavigationProp;
  route: SplashScreenRouteProp;
};

export type HomeScreenProps = {
  navigation: HomeScreenNavigationProp;
  route: HomeScreenRouteProp;
};

export type ScanScreenProps = {
  navigation: ScanScreenNavigationProp;
  route: ScanScreenRouteProp;
};

export type VehicleDetailsScreenProps = {
  navigation: VehicleDetailsScreenNavigationProp;
  route: VehicleDetailsScreenRouteProp;
};

export type AddVehicleScreenProps = {
  navigation: AddVehicleScreenNavigationProp;
  route: AddVehicleScreenRouteProp;
};

export type DirectoryScreenProps = {
  navigation: DirectoryScreenNavigationProp;
  route: DirectoryScreenRouteProp;
};

export type VisitorScreenProps = {
  navigation: VisitorScreenNavigationProp;
  route: VisitorScreenRouteProp;
};

export type SettingsScreenProps = {
  navigation: SettingsScreenNavigationProp;
  route: SettingsScreenRouteProp;
};

export type RecordNotFoundScreenProps = {
  navigation: RecordNotFoundScreenNavigationProp;
  route: RecordNotFoundScreenRouteProp;
};

/**
 * Generic Navigation Prop
 * Use this with useNavigation hook: useNavigation<RootNavigationProp>()
 */
export type RootNavigationProp = StackNavigationProp<RootStackParamList>;

/**
 * Helper type for useRoute hook
 * Use this to get typed route params: useRoute<RouteProps<'ScreenName'>>()
 */
export type RouteProps<T extends keyof RootStackParamList> = RouteProp<RootStackParamList, T>;

/**
 * Helper type for useNavigation hook with specific screen
 * Use this for type-safe navigation: useNavigation<NavigationProps<'ScreenName'>>()
 */
export type NavigationProps<T extends keyof RootStackParamList> = StackNavigationProp<RootStackParamList, T>;

// Declare global types for React Navigation
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

