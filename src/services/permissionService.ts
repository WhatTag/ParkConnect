/**
 * Permission Service - Role-Based Access Control (RBAC)
 * Defines permissions for Admin, Resident, and Security roles
 */

import type { UserMode } from '../types';

// Permission definitions for each role
export interface RolePermissions {
  canAddVehicle: boolean;
  canEditVehicle: boolean;
  canDeleteVehicle: boolean;
  canDeleteVisitorVehicle: boolean; // Specific permission for visitor vehicles
  canAddResident: boolean;
  canEditResident: boolean;
  canDeleteResident: boolean;
  canExportData: boolean;
  canImportData: boolean;
  canChangeSettings: boolean;
  canViewAllVehicles: boolean;
  canViewAllLogs: boolean;
  canScanVehicle: boolean;
  canCallResident: boolean;
}

// Permission matrix for all roles
export const PERMISSIONS: Record<UserMode, RolePermissions> = {
  Admin: {
    canAddVehicle: true,
    canEditVehicle: true,
    canDeleteVehicle: true,
    canDeleteVisitorVehicle: true,
    canAddResident: true,
    canEditResident: true,
    canDeleteResident: true,
    canExportData: true,
    canImportData: true,
    canChangeSettings: true,
    canViewAllVehicles: true,
    canViewAllLogs: true,
    canScanVehicle: true,
    canCallResident: true,
  },
  Resident: {
    canAddVehicle: true, // Own vehicles only (Owner category)
    canEditVehicle: true, // Own vehicles only
    canDeleteVehicle: false, // Cannot delete any vehicles
    canDeleteVisitorVehicle: false,
    canAddResident: true,
    canEditResident: false,
    canDeleteResident: false,
    canExportData: false,
    canImportData: false,
    canChangeSettings: false,
    canViewAllVehicles: false, // Only own vehicles
    canViewAllLogs: false, // Only own unit logs
    canScanVehicle: true,
    canCallResident: true,
  },
  Security: {
    canAddVehicle: true, // All categories
    canEditVehicle: false, // Cannot edit any vehicles
    canDeleteVehicle: false, // Cannot delete Owner/Staff vehicles
    canDeleteVisitorVehicle: true, // Can delete Visitor vehicles only
    canAddResident: false,
    canEditResident: false,
    canDeleteResident: false,
    canExportData: false,
    canImportData: false,
    canChangeSettings: false,
    canViewAllVehicles: true,
    canViewAllLogs: true,
    canScanVehicle: true,
    canCallResident: true,
  },
};

/**
 * Check if a role has a specific permission
 */
export const hasPermission = (
  role: UserMode,
  permission: keyof RolePermissions
): boolean => {
  return PERMISSIONS[role]?.[permission] ?? false;
};

/**
 * Check if user can edit a specific vehicle based on role and ownership
 */
export const canEditVehicle = (
  role: UserMode,
  vehicleUnitNumber: string,
  userUnitNumber?: string
): boolean => {
  if (role === 'Admin') {
    return true; // Admin can edit all vehicles
  }

  if (role === 'Resident') {
    // Resident can only edit their own vehicles
    return userUnitNumber === vehicleUnitNumber;
  }

  if (role === 'Security') {
    return false; // Security cannot edit any vehicles
  }

  return false;
};

/**
 * Check if user can delete a specific vehicle based on role and category
 */
export const canDeleteVehicle = (
  role: UserMode,
  vehicleCategory: string
): boolean => {
  if (role === 'Admin') {
    return true; // Admin can delete all vehicles
  }

  if (role === 'Resident') {
    return false; // Resident cannot delete any vehicles
  }

  if (role === 'Security') {
    // Security can only delete Visitor vehicles
    return vehicleCategory === 'Visitor';
  }

  return false;
};

/**
 * Get allowed vehicle categories for adding based on role
 */
export const getAllowedVehicleCategories = (role: UserMode): string[] => {
  if (role === 'Admin' || role === 'Security') {
    return ['Owner', 'Staff', 'Visitor'];
  }

  if (role === 'Resident') {
    return ['Owner']; // Residents can only add Owner vehicles
  }

  return [];
};

/**
 * Check if user needs PIN authentication for their role
 */
export const requiresPinAuth = (role: UserMode): boolean => {
  return role === 'Admin' || role === 'Resident';
};

