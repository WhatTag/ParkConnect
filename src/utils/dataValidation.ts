/**
 * Data Validation Utilities
 * Validation rules for import data
 */

import type { ValidationError, ValidationSeverity } from '../types/importExport';

/**
 * Create validation error
 */
export const createValidationError = (
  severity: ValidationSeverity,
  table: string,
  row: number,
  field: string,
  message: string,
  value?: any
): ValidationError => ({
  severity,
  table,
  row,
  field,
  message,
  value,
});

/**
 * Validate required field
 */
export const validateRequired = (
  value: any,
  table: string,
  row: number,
  field: string
): ValidationError | null => {
  if (value === null || value === undefined || value === '') {
    return createValidationError(
      'error',
      table,
      row,
      field,
      `${field} is required`,
      value
    );
  }
  return null;
};

/**
 * Validate phone number format (10 digits)
 */
export const validatePhoneNumber = (
  phone: string,
  table: string,
  row: number,
  field: string
): ValidationError | null => {
  if (!phone) return null; // Optional field
  
  const phoneRegex = /^\d{10}$/;
  const cleanPhone = phone.replace(/\s/g, '');
  
  if (!phoneRegex.test(cleanPhone)) {
    return createValidationError(
      'warning',
      table,
      row,
      field,
      'Phone number should be 10 digits',
      phone
    );
  }
  
  return null;
};

/**
 * Validate vehicle number format (Indian format: XX-00-XX-0000)
 */
export const validateVehicleNumber = (
  vehicleNumber: string,
  table: string,
  row: number,
  field: string
): ValidationError | null => {
  if (!vehicleNumber) {
    return createValidationError(
      'error',
      table,
      row,
      field,
      'Vehicle number is required',
      vehicleNumber
    );
  }
  
  // Basic validation - should have letters and numbers
  const hasLetters = /[A-Z]/i.test(vehicleNumber);
  const hasNumbers = /\d/.test(vehicleNumber);
  
  if (!hasLetters || !hasNumbers) {
    return createValidationError(
      'warning',
      table,
      row,
      field,
      'Vehicle number format may be invalid (should contain letters and numbers)',
      vehicleNumber
    );
  }
  
  return null;
};

/**
 * Validate unit number format
 */
export const validateUnitNumber = (
  unitNumber: string,
  table: string,
  row: number,
  field: string
): ValidationError | null => {
  if (!unitNumber) {
    return createValidationError(
      'error',
      table,
      row,
      field,
      'Unit number is required',
      unitNumber
    );
  }
  
  // Check if it's a valid apartment unit (101-518) or villa (Villa-1 to Villa-7)
  const isApartment = /^[1-5](0[1-9]|1[0-8])$/.test(unitNumber);
  const isVilla = /^Villa-[1-7]$/i.test(unitNumber);
  
  if (!isApartment && !isVilla) {
    return createValidationError(
      'warning',
      table,
      row,
      field,
      'Unit number format may be invalid (expected: 101-518 for apartments, Villa-1 to Villa-7 for villas)',
      unitNumber
    );
  }
  
  return null;
};

/**
 * Validate owner type
 */
export const validateOwnerType = (
  ownerType: string,
  table: string,
  row: number,
  field: string
): ValidationError | null => {
  const validTypes = ['Resident', 'Visitor', 'Staff'];
  
  if (!ownerType) {
    return createValidationError(
      'error',
      table,
      row,
      field,
      'Owner type is required',
      ownerType
    );
  }
  
  if (!validTypes.includes(ownerType)) {
    return createValidationError(
      'error',
      table,
      row,
      field,
      `Owner type must be one of: ${validTypes.join(', ')}`,
      ownerType
    );
  }
  
  return null;
};

/**
 * Validate datetime format
 */
export const validateDateTime = (
  dateTime: string,
  table: string,
  row: number,
  field: string
): ValidationError | null => {
  if (!dateTime) return null; // Optional field
  
  const date = new Date(dateTime);
  if (isNaN(date.getTime())) {
    return createValidationError(
      'error',
      table,
      row,
      field,
      'Invalid date/time format',
      dateTime
    );
  }
  
  return null;
};

