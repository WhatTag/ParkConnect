/**
 * App Settings Service
 * Centralized settings management for ParkConnectPlus
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * App Settings Interface
 * Defines all configurable settings in the app
 */
export interface AppSettings {
  // Security Settings
  adminPinHash: string | null;
  biometricEnabled: boolean;
  autoLockTimeout: number; // minutes
  maxFailedAttempts: number;
  
  // Visitor Settings
  overstayThreshold: number; // hours
  frequentVisitorThreshold: number; // visits per month
  autoExitAfter: number; // hours, 0 = manual only
  lateNightHour: number; // 24-hour format (22 = 10 PM)
  
  // Phone Settings
  quickCallEnabled: boolean;
  confirmBeforeCall: boolean;
  defaultContactMethod: 'call' | 'sms' | 'whatsapp';
  
  // Export Settings
  includeNotesInExport: boolean;
  autoExportFrequency: 'never' | 'daily' | 'weekly' | 'monthly';
  exportDestination: string;
  
  // Display Settings
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  timeFormat: '12h' | '24h';
  theme: 'light' | 'dark' | 'auto';
  language: 'en' | 'hi';
  
  // Community Settings
  communityName: string;
  communityAddress: string;
  
  // Notification Settings
  enableAlerts: boolean;
  alertSound: boolean;
  vibration: boolean;
}

/**
 * Default Settings
 * Fallback values for all settings
 */
export const DEFAULT_SETTINGS: AppSettings = {
  // Security
  adminPinHash: null,
  biometricEnabled: false,
  autoLockTimeout: 5,
  maxFailedAttempts: 5,
  
  // Visitor
  overstayThreshold: 8,
  frequentVisitorThreshold: 10,
  autoExitAfter: 0,
  lateNightHour: 22,
  
  // Phone
  quickCallEnabled: true,
  confirmBeforeCall: false,
  defaultContactMethod: 'call',
  
  // Export
  includeNotesInExport: true,
  autoExportFrequency: 'never',
  exportDestination: '/storage/emulated/0/Download',
  
  // Display
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12h',
  theme: 'light',
  language: 'en',
  
  // Community
  communityName: 'My Community',
  communityAddress: '',
  
  // Notifications
  enableAlerts: true,
  alertSound: true,
  vibration: true,
};

const SETTINGS_STORAGE_KEY = 'app_settings';

/**
 * Get all settings
 * Loads from AsyncStorage and merges with defaults
 */
export const getSettings = async (): Promise<AppSettings> => {
  try {
    const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to ensure all keys exist
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
    
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('❌ Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
};

/**
 * Get a single setting by key
 * Type-safe with generics
 */
export const getSetting = async <K extends keyof AppSettings>(
  key: K
): Promise<AppSettings[K]> => {
  try {
    const settings = await getSettings();
    return settings[key];
  } catch (error) {
    console.error(`❌ Error getting setting ${key}:`, error);
    return DEFAULT_SETTINGS[key];
  }
};

/**
 * Set a single setting
 * Type-safe with generics
 */
export const setSetting = async <K extends keyof AppSettings>(
  key: K,
  value: AppSettings[K]
): Promise<void> => {
  try {
    // Validate setting
    if (!validateSetting(key, value)) {
      throw new Error(`Invalid value for setting ${key}: ${value}`);
    }
    
    const settings = await getSettings();
    settings[key] = value;
    
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    console.log(`✅ Setting saved: ${key} = ${value}`);
  } catch (error) {
    console.error(`❌ Error setting ${key}:`, error);
    throw error;
  }
};

/**
 * Update multiple settings at once
 */
export const updateSettings = async (updates: Partial<AppSettings>): Promise<void> => {
  try {
    const settings = await getSettings();
    const updated = { ...settings, ...updates };
    
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    console.log('✅ Settings updated:', Object.keys(updates));
  } catch (error) {
    console.error('❌ Error updating settings:', error);
    throw error;
  }
};

/**
 * Reset all settings to defaults
 */
export const resetSettings = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    console.log('✅ Settings reset to defaults');
  } catch (error) {
    console.error('❌ Error resetting settings:', error);
    throw error;
  }
};

/**
 * Validate setting value
 */
export const validateSetting = (key: keyof AppSettings, value: any): boolean => {
  switch (key) {
    case 'autoLockTimeout':
      return typeof value === 'number' && value >= 0 && value <= 60;
    
    case 'maxFailedAttempts':
      return typeof value === 'number' && value >= 3 && value <= 10;
    
    case 'overstayThreshold':
      return typeof value === 'number' && value >= 1 && value <= 48;
    
    case 'frequentVisitorThreshold':
      return typeof value === 'number' && value >= 1 && value <= 100;
    
    case 'autoExitAfter':
      return typeof value === 'number' && value >= 0 && value <= 48;
    
    case 'lateNightHour':
      return typeof value === 'number' && value >= 0 && value <= 23;
    
    case 'dateFormat':
      return ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].includes(value);
    
    case 'timeFormat':
      return ['12h', '24h'].includes(value);
    
    case 'theme':
      return ['light', 'dark', 'auto'].includes(value);
    
    case 'language':
      return ['en', 'hi'].includes(value);
    
    case 'defaultContactMethod':
      return ['call', 'sms', 'whatsapp'].includes(value);
    
    case 'autoExportFrequency':
      return ['never', 'daily', 'weekly', 'monthly'].includes(value);
    
    default:
      return true; // Allow other settings without validation
  }
};

/**
 * Export settings to JSON
 * For backup purposes
 */
export const exportSettingsToJSON = async (): Promise<string> => {
  const settings = await getSettings();
  return JSON.stringify(settings, null, 2);
};

/**
 * Import settings from JSON
 * For restore purposes
 */
export const importSettingsFromJSON = async (json: string): Promise<void> => {
  try {
    const settings = JSON.parse(json);
    await updateSettings(settings);
    console.log('✅ Settings imported successfully');
  } catch (error) {
    console.error('❌ Error importing settings:', error);
    throw new Error('Invalid settings JSON');
  }
};

