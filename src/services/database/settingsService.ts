/**
 * Settings Service - Operations for SETTINGS table
 * Handles app settings and admin PIN management
 */

import { getDatabase } from './db';
import type { Setting, UserMode } from '../../types';

// Setting keys
export const SETTING_KEYS = {
  ADMIN_PIN: 'admin_pin',
  RESIDENT_PIN: 'resident_pin',
  USER_MODE: 'user_mode',
  COMMUNITY_NAME: 'community_name',
  LAST_BACKUP: 'last_backup',
} as const;

/**
 * Get a setting value by key
 */
export const getSetting = async (key: string): Promise<string | null> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql(
      'SELECT value FROM SETTINGS WHERE key = ?',
      [key]
    );
    
    if (result[0].rows.length > 0) {
      return result[0].rows.item(0).value;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting setting:', error);
    throw error;
  }
};

/**
 * Set a setting value
 */
export const setSetting = async (key: string, value: string): Promise<void> => {
  const db = await getDatabase();
  
  try {
    await db.executeSql(
      'INSERT OR REPLACE INTO SETTINGS (key, value) VALUES (?, ?)',
      [key, value]
    );
    console.log('✅ Setting saved successfully:', key);
  } catch (error) {
    console.error('❌ Error setting value:', error);
    throw error;
  }
};

/**
 * Delete a setting
 */
export const deleteSetting = async (key: string): Promise<void> => {
  const db = await getDatabase();
  
  try {
    await db.executeSql('DELETE FROM SETTINGS WHERE key = ?', [key]);
    console.log('✅ Setting deleted successfully:', key);
  } catch (error) {
    console.error('❌ Error deleting setting:', error);
    throw error;
  }
};

/**
 * Get all settings
 */
export const getAllSettings = async (): Promise<Setting[]> => {
  const db = await getDatabase();
  
  try {
    const result = await db.executeSql('SELECT * FROM SETTINGS');
    
    const settings: Setting[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      settings.push(result[0].rows.item(i) as Setting);
    }
    
    return settings;
  } catch (error) {
    console.error('❌ Error getting all settings:', error);
    throw error;
  }
};

/**
 * Get admin PIN (hashed)
 */
export const getAdminPin = async (): Promise<string | null> => {
  return getSetting(SETTING_KEYS.ADMIN_PIN);
};

/**
 * Set admin PIN (should be hashed before calling this)
 */
export const setAdminPin = async (hashedPin: string): Promise<void> => {
  return setSetting(SETTING_KEYS.ADMIN_PIN, hashedPin);
};

/**
 * Check if admin PIN is set
 */
export const isAdminPinSet = async (): Promise<boolean> => {
  const pin = await getAdminPin();
  return pin !== null && pin.length > 0;
};

/**
 * Verify admin PIN
 * Compares provided PIN with stored PIN
 * For now, uses simple comparison (can be enhanced with hashing later)
 */
export const verifyAdminPIN = async (pin: string): Promise<boolean> => {
  try {
    const storedPin = await getAdminPin();

    // If no PIN is set, default PIN is '0000'
    if (!storedPin) {
      return pin === '0000';
    }

    // Compare provided PIN with stored PIN
    return pin === storedPin;
  } catch (error) {
    console.error('❌ Error verifying admin PIN:', error);
    return false;
  }
};

/**
 * Get resident PIN
 */
export const getResidentPin = async (): Promise<string | null> => {
  return getSetting(SETTING_KEYS.RESIDENT_PIN);
};

/**
 * Set resident PIN
 */
export const setResidentPin = async (pin: string): Promise<void> => {
  return setSetting(SETTING_KEYS.RESIDENT_PIN, pin);
};

/**
 * Check if resident PIN is set
 */
export const isResidentPinSet = async (): Promise<boolean> => {
  const pin = await getResidentPin();
  return pin !== null && pin.length > 0;
};

/**
 * Verify resident PIN
 * Compares provided PIN with stored PIN
 */
export const verifyResidentPIN = async (pin: string): Promise<boolean> => {
  try {
    const storedPin = await getResidentPin();

    // If no PIN is set, default PIN is '1111'
    if (!storedPin) {
      return pin === '1111';
    }

    // Compare provided PIN with stored PIN
    return pin === storedPin;
  } catch (error) {
    console.error('❌ Error verifying resident PIN:', error);
    return false;
  }
};

/**
 * Get current user mode
 */
export const getUserMode = async (): Promise<UserMode> => {
  const mode = await getSetting(SETTING_KEYS.USER_MODE);
  return (mode as UserMode) || 'Resident';
};

/**
 * Set user mode
 */
export const setUserMode = async (mode: UserMode): Promise<void> => {
  return setSetting(SETTING_KEYS.USER_MODE, mode);
};

/**
 * Get community name
 */
export const getCommunityName = async (): Promise<string | null> => {
  return getSetting(SETTING_KEYS.COMMUNITY_NAME);
};

/**
 * Set community name
 */
export const setCommunityName = async (name: string): Promise<void> => {
  return setSetting(SETTING_KEYS.COMMUNITY_NAME, name);
};

/**
 * Get last backup timestamp
 */
export const getLastBackup = async (): Promise<string | null> => {
  return getSetting(SETTING_KEYS.LAST_BACKUP);
};

/**
 * Set last backup timestamp
 */
export const setLastBackup = async (timestamp: string): Promise<void> => {
  return setSetting(SETTING_KEYS.LAST_BACKUP, timestamp);
};

export default {
  getSetting,
  setSetting,
  deleteSetting,
  getAllSettings,
  getAdminPin,
  setAdminPin,
  isAdminPinSet,
  verifyAdminPIN,
  getResidentPin,
  setResidentPin,
  isResidentPinSet,
  verifyResidentPIN,
  getUserMode,
  setUserMode,
  getCommunityName,
  setCommunityName,
  getLastBackup,
  setLastBackup,
};

