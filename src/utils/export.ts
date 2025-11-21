/**
 * CSV Export Utilities
 * Functions for exporting vehicle data to CSV format
 */

import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import type { Vehicle } from '../types';

/**
 * Escape CSV value
 * Handles quotes, commas, and newlines
 */
export const escapeCSVValue = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);

  // If value contains comma, quote, or newline, wrap in quotes and escape quotes
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
};

/**
 * Generate CSV from vehicles array
 * Returns CSV string with header row
 */
export const generateCSV = (vehicles: Vehicle[]): string => {
  // CSV Header
  const headers = [
    'Vehicle Number',
    'Owner Name',
    'Phone',
    'Apartment Number',
    'Vehicle Type',
    'Category',
    'Notes',
    'Created At',
    'Updated At',
  ];

  const headerRow = headers.map(escapeCSVValue).join(',');

  // CSV Rows
  const dataRows = vehicles.map((vehicle) => {
    const row = [
      vehicle.vehicle_number,
      vehicle.owner_name,
      vehicle.phone,
      vehicle.apartment_number,
      vehicle.vehicle_type,
      vehicle.category,
      vehicle.notes || '',
      vehicle.created_at,
      vehicle.updated_at,
    ];

    return row.map(escapeCSVValue).join(',');
  });

  // Combine header and data
  return [headerRow, ...dataRows].join('\n');
};

/**
 * Generate filename with timestamp
 * Format: parkconnect_export_20250115_143022.csv
 */
export const generateFilename = (prefix: string = 'parkconnect_export'): string => {
  const now = new Date();
  
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  const timestamp = `${year}${month}${day}_${hours}${minutes}${seconds}`;
  
  return `${prefix}_${timestamp}.csv`;
};

/**
 * Save CSV to file
 * Saves to Downloads directory on Android
 * Returns file path
 */
export const saveCSVToFile = async (
  csvContent: string,
  filename: string
): Promise<string> => {
  try {
    // Use Downloads directory for Android
    const downloadPath = RNFS.DownloadDirectoryPath;
    const filePath = `${downloadPath}/${filename}`;

    // Write file
    await RNFS.writeFile(filePath, csvContent, 'utf8');

    console.log('✅ CSV file saved:', filePath);
    return filePath;
  } catch (error) {
    console.error('❌ Error saving CSV file:', error);
    throw new Error('Failed to save CSV file');
  }
};

/**
 * Share file using native share sheet
 */
export const shareFile = async (filePath: string): Promise<void> => {
  try {
    const shareOptions = {
      title: 'Share Vehicle Data',
      message: 'ParkConnect+ Vehicle Export',
      url: `file://${filePath}`,
      type: 'text/csv',
      subject: 'Vehicle Data Export',
    };

    await Share.open(shareOptions);
    console.log('✅ File shared successfully');
  } catch (error: any) {
    // User cancelled share
    if (error.message && error.message.includes('User did not share')) {
      console.log('ℹ️ User cancelled share');
      return;
    }
    console.error('❌ Error sharing file:', error);
    throw new Error('Failed to share file');
  }
};

/**
 * Export vehicles to CSV and share
 * Complete flow: generate CSV, save to file, open share sheet
 */
export const exportAndShare = async (
  vehicles: Vehicle[],
  filenamePrefix: string = 'parkconnect_export'
): Promise<string> => {
  try {
    // Generate CSV content
    const csvContent = generateCSV(vehicles);

    // Generate filename
    const filename = generateFilename(filenamePrefix);

    // Save to file
    const filePath = await saveCSVToFile(csvContent, filename);

    // Share file
    await shareFile(filePath);

    return filePath;
  } catch (error) {
    console.error('❌ Error in export and share:', error);
    throw error;
  }
};

/**
 * Get export statistics
 */
export const getExportStats = (vehicles: Vehicle[]): {
  total: number;
  owners: number;
  visitors: number;
  twoWheelers: number;
  fourWheelers: number;
} => {
  return {
    total: vehicles.length,
    owners: vehicles.filter((v) => v.category === 'Owner').length,
    visitors: vehicles.filter((v) => v.category === 'Visitor').length,
    twoWheelers: vehicles.filter((v) => v.vehicle_type === '2W').length,
    fourWheelers: vehicles.filter((v) => v.vehicle_type === '4W').length,
  };
};

