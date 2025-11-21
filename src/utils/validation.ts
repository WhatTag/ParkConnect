/**
 * Validation Utilities
 * Form validation helpers for vehicle data
 */

import type { VehicleInput, FormErrors, ValidationResult } from '../types';

/**
 * Validate vehicle number format
 * Accepts Indian vehicle number formats:
 * - Standard: XX00XX0000 (e.g., MH12AB1234)
 * - Old format: XX00X0000 (e.g., MH12A1234)
 * - With separators: XX-00-XX-0000, XX 00 XX 0000
 *
 * Format: State(2) + District(2) + Series(1-3) + Number(1-4)
 */
export const validateVehicleNumber = (vehicleNumber: string): boolean => {
  if (!vehicleNumber || vehicleNumber.trim().length === 0) {
    return false;
  }

  // Remove spaces and hyphens
  const cleaned = vehicleNumber.replace(/[\s-]/g, '').toUpperCase();

  // Indian vehicle number format patterns:
  // Pattern 1: XX00XX0000 (Standard - 2 letters, 2 digits, 2 letters, 4 digits)
  // Pattern 2: XX00XXX0000 (3 letter series)
  // Pattern 3: XX00X0000 (Old format - 1 letter series)
  // Total length: 8-11 characters

  // Comprehensive regex for Indian vehicle numbers:
  // - 2 letters (State code)
  // - 2 digits (District code)
  // - 1-3 letters (Series)
  // - 1-4 digits (Unique number)
  const regex = /^[A-Z]{2}\d{2}[A-Z]{1,3}\d{1,4}$/;

  return regex.test(cleaned) && cleaned.length >= 8 && cleaned.length <= 11;
};

/**
 * Validate phone number
 * Accepts: 10 digit Indian mobile numbers
 */
export const validatePhone = (phone: string): boolean => {
  if (!phone || phone.trim().length === 0) {
    return false;
  }
  
  // Remove spaces, hyphens, and +91
  const cleaned = phone.replace(/[\s-+]/g, '');
  
  // Check if it's a 10-digit number starting with 6-9
  const regex = /^[6-9][0-9]{9}$/;
  
  return regex.test(cleaned);
};

/**
 * Validate owner name
 */
export const validateOwnerName = (name: string): boolean => {
  if (!name || name.trim().length === 0) {
    return false;
  }
  
  // At least 2 characters, only letters and spaces
  const regex = /^[a-zA-Z\s]{2,}$/;
  
  return regex.test(name.trim());
};

/**
 * Validate apartment number
 */
export const validateApartmentNumber = (apartmentNumber: string): boolean => {
  if (!apartmentNumber || apartmentNumber.trim().length === 0) {
    return false;
  }
  
  // At least 1 character, alphanumeric with optional dash/slash
  const regex = /^[a-zA-Z0-9\-/]{1,}$/;
  
  return regex.test(apartmentNumber.trim());
};

/**
 * Clean vehicle number - remove all separators and convert to uppercase
 * Example: mh-12-ab-1234 -> MH12AB1234
 */
export const cleanVehicleNumber = (vehicleNumber: string): string => {
  return vehicleNumber.replace(/[\s-]/g, '').toUpperCase();
};

/**
 * Format vehicle number to standard format
 * Example: mh12ab1234 -> MH-12-AB-1234
 * Supports various Indian number plate formats:
 * - Standard: XX-00-XX-0000 (e.g., MH-12-AB-1234)
 * - Old format: XX-00-X-0000 (e.g., MH-12-A-1234)
 */
export const formatVehicleNumber = (vehicleNumber: string): string => {
  const cleaned = cleanVehicleNumber(vehicleNumber);

  if (!cleaned) return '';

  // Indian vehicle number format: XX00XX0000 or XX00X0000
  // State code (2 letters) + District code (2 digits) + Series (1-3 letters) + Number (4 digits)

  // Match the pattern: 2 letters, 2 digits, 1-3 letters, remaining digits
  const match = cleaned.match(/^([A-Z]{2})(\d{2})([A-Z]{1,3})(\d{1,4})$/);

  if (match) {
    const [, state, district, series, number] = match;
    // Pad the number with leading zeros if less than 4 digits
    const paddedNumber = number.padStart(4, '0');
    return `${state}-${district}-${series}-${paddedNumber}`;
  }

  // Fallback: Try to format based on length
  if (cleaned.length >= 10) {
    // Assume format: XX00XX0000
    return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 4)}-${cleaned.slice(4, 6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length >= 8) {
    // Assume format: XX00X0000 or partial
    return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 4)}-${cleaned.slice(4)}`;
  } else if (cleaned.length >= 4) {
    // Partial format: XX00...
    return `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
  }

  return cleaned;
};

/**
 * Format vehicle number as user types (real-time formatting)
 * Adds hyphens automatically at appropriate positions
 * Example: MH12AB1234 -> MH-12-AB-1234
 */
export const formatVehicleNumberRealtime = (input: string): string => {
  // Remove all non-alphanumeric characters and convert to uppercase
  const cleaned = input.replace(/[^A-Z0-9]/gi, '').toUpperCase();

  if (!cleaned) return '';

  let formatted = '';

  // Add state code (first 2 characters)
  if (cleaned.length > 0) {
    formatted = cleaned.slice(0, 2);
  }

  // Add hyphen and district code (next 2 characters)
  if (cleaned.length > 2) {
    formatted += '-' + cleaned.slice(2, 4);
  }

  // Add hyphen and series (next 1-3 characters - letters only)
  if (cleaned.length > 4) {
    formatted += '-' + cleaned.slice(4, 7);
  }

  // Add hyphen and number (remaining characters - up to 4 digits)
  if (cleaned.length > 7) {
    formatted += '-' + cleaned.slice(7, 11);
  }

  return formatted;
};

/**
 * Format phone number
 * Example: 9876543210 -> +91 98765 43210
 */
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/[\s-+]/g, '');
  
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  
  return phone;
};

/**
 * Validate complete vehicle form
 */
export const validateVehicleForm = (vehicle: VehicleInput): ValidationResult => {
  const errors: FormErrors = {};
  
  // Validate vehicle number
  if (!vehicle.vehicle_number || vehicle.vehicle_number.trim().length === 0) {
    errors.vehicle_number = 'Vehicle number is required';
  } else if (!validateVehicleNumber(vehicle.vehicle_number)) {
    errors.vehicle_number = 'Invalid vehicle number format';
  }
  
  // Validate owner name
  if (!vehicle.owner_name || vehicle.owner_name.trim().length === 0) {
    errors.owner_name = 'Owner name is required';
  } else if (!validateOwnerName(vehicle.owner_name)) {
    errors.owner_name = 'Name should contain only letters (min 2 characters)';
  }
  
  // Validate phone
  if (!vehicle.phone || vehicle.phone.trim().length === 0) {
    errors.phone = 'Phone number is required';
  } else if (!validatePhone(vehicle.phone)) {
    errors.phone = 'Invalid phone number (10 digits required)';
  }
  
  // Validate apartment number
  if (!vehicle.apartment_number || vehicle.apartment_number.trim().length === 0) {
    errors.apartment_number = 'Apartment number is required';
  } else if (!validateApartmentNumber(vehicle.apartment_number)) {
    errors.apartment_number = 'Invalid apartment number';
  }
  
  // Validate vehicle type
  if (!vehicle.vehicle_type) {
    errors.vehicle_type = 'Vehicle type is required';
  }
  
  // Validate category
  if (!vehicle.category) {
    errors.category = 'Category is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export default {
  validateVehicleNumber,
  validatePhone,
  validateOwnerName,
  validateApartmentNumber,
  cleanVehicleNumber,
  formatVehicleNumber,
  formatVehicleNumberRealtime,
  formatPhone,
  validateVehicleForm,
};

