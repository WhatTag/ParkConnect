/**
 * App Navigator - Main navigation configuration
 * Stack Navigator with all screens and header styling
 */

import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { theme } from '../theme';
import type { RootStackParamList } from './types';

// Import all screens
import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import ScanScreen from '../screens/ScanScreen';
import VehicleDetailsScreen from '../screens/VehicleDetailsScreen';
import AddVehicleScreen from '../screens/AddVehicleScreen';
import DirectoryScreen from '../screens/DirectoryScreen';
import VisitorScreen from '../screens/VisitorScreen';
import AlertsScreen from '../screens/AlertsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ChangePinScreen from '../screens/ChangePinScreen';
import RecordNotFoundScreen from '../screens/RecordNotFoundScreen';
import ResidentListScreen from '../screens/ResidentListScreen';
import ResidentDetailsScreen from '../screens/ResidentDetailsScreen';
import AddResidentScreen from '../screens/AddResidentScreen';
import ResidentVehiclesScreen from '../screens/ResidentVehiclesScreen';
import PropertyLayoutScreen from '../screens/PropertyLayoutScreen';
import BlockDetailsScreen from '../screens/BlockDetailsScreen';
import StaffListScreen from '../screens/StaffListScreen';
import StaffDetailsScreen from '../screens/StaffDetailsScreen';
import AddStaffScreen from '../screens/AddStaffScreen';
import ExportDataScreen from '../screens/ExportDataScreen';
import ImportDataScreen from '../screens/ImportDataScreen';

const Stack = createStackNavigator<RootStackParamList>();

/**
 * Default screen options for all screens
 */
const defaultScreenOptions = {
  headerStyle: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerTintColor: theme.colors.textOnPrimary,
  headerTitleStyle: {
    fontFamily: theme.fontFamily.bold,
    fontSize: theme.fontSize.lg,
  },
  headerBackTitleVisible: false,
  ...TransitionPresets.SlideFromRightIOS,
};

export const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={defaultScreenOptions}
    >
      {/* Splash Screen - No header */}
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{
          headerShown: false,
        }}
      />

      {/* Home Screen - Main dashboard */}
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerShown: false, // Custom gradient header in HomeScreen component
        }}
      />

      {/* Scan Screen - OCR Camera */}
      <Stack.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          title: 'Scan License Plate',
          headerShown: false, // Full screen camera
        }}
      />

      {/* Vehicle Details Screen */}
      <Stack.Screen
        name="VehicleDetails"
        component={VehicleDetailsScreen}
        options={{
          title: 'Vehicle Details',
        }}
      />

      {/* Add/Edit Vehicle Screen */}
      <Stack.Screen
        name="AddVehicle"
        component={AddVehicleScreen}
        options={({ route }) => ({
          title: route.params?.mode === 'edit' ? 'Edit Vehicle' : 'Add Vehicle',
        })}
      />

      {/* Directory Screen - Vehicle list */}
      <Stack.Screen
        name="Directory"
        component={DirectoryScreen}
        options={{
          title: 'Vehicle Directory',
        }}
      />

      {/* Visitor Screen - Active visitors */}
      <Stack.Screen
        name="Visitor"
        component={VisitorScreen}
        options={{
          title: 'Visitor Management',
        }}
      />

      {/* Alerts Screen - Visitor alerts */}
      <Stack.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{
          title: 'Visitor Alerts',
        }}
      />

      {/* Settings Screen */}
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
        }}
      />

      {/* Change PIN Screen */}
      <Stack.Screen
        name="ChangePin"
        component={ChangePinScreen}
        options={{
          title: 'Change Admin PIN',
        }}
      />

      {/* Record Not Found Screen */}
      <Stack.Screen
        name="RecordNotFound"
        component={RecordNotFoundScreen}
        options={{
          title: 'Vehicle Not Found',
        }}
      />

      {/* Resident Management Screens */}
      <Stack.Screen
        name="ResidentList"
        component={ResidentListScreen}
        options={{
          title: 'Residents',
        }}
      />

      <Stack.Screen
        name="ResidentDetails"
        component={ResidentDetailsScreen}
        options={{
          title: 'Resident Details',
        }}
      />

      <Stack.Screen
        name="AddResident"
        component={AddResidentScreen}
        options={({ route }) => ({
          title: route.params?.mode === 'edit' ? 'Edit Resident' : 'Add Resident',
        })}
      />

      <Stack.Screen
        name="ResidentVehicles"
        component={ResidentVehiclesScreen}
        options={{
          title: 'Resident Vehicles',
        }}
      />

      {/* Property Layout Screens */}
      <Stack.Screen
        name="PropertyLayout"
        component={PropertyLayoutScreen}
        options={{
          title: 'Property Layout',
        }}
      />

      <Stack.Screen
        name="BlockDetails"
        component={BlockDetailsScreen}
        options={({ route }) => ({
          title: route.params?.buildingName || 'Block Details',
        })}
      />

      {/* Staff Management Screens */}
      <Stack.Screen
        name="StaffList"
        component={StaffListScreen}
        options={({ route }) => ({
          title: route.params?.commonAreaName ? `${route.params.commonAreaName} Staff` : 'Staff Management',
        })}
      />

      <Stack.Screen
        name="StaffDetails"
        component={StaffDetailsScreen}
        options={{
          title: 'Staff Details',
        }}
      />

      <Stack.Screen
        name="AddStaff"
        component={AddStaffScreen}
        options={({ route }) => ({
          title: route.params?.mode === 'edit' ? 'Edit Staff' : 'Add Staff',
        })}
      />

      {/* Data Export/Import Screens */}
      <Stack.Screen
        name="ExportData"
        component={ExportDataScreen}
        options={{
          title: 'Export Data',
        }}
      />

      <Stack.Screen
        name="ImportData"
        component={ImportDataScreen}
        options={{
          title: 'Import Data',
        }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;

