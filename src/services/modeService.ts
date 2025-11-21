/**
 * Mode Management Service
 * Handles user mode switching and permission checking
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserMode, Feature, FEATURE_MATRIX, MODE_CONFIGS, ModeConfig } from '../types/modes';
import { verifyAdminPIN, verifyResidentPIN } from './database/settingsService';

// AsyncStorage keys
const MODE_STORAGE_KEY = 'user_mode';
const DEFAULT_MODE: UserMode = 'Resident';

/**
 * Get current user mode
 * Returns stored mode or default to Resident
 */
export const getCurrentMode = async (): Promise<UserMode> => {
  try {
    const storedMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
    
    if (storedMode && isValidMode(storedMode)) {
      return storedMode as UserMode;
    }
    
    // Default to Resident if no mode set
    return DEFAULT_MODE;
  } catch (error) {
    console.error('❌ Error getting current mode:', error);
    return DEFAULT_MODE;
  }
};

/**
 * Set current user mode
 * Saves mode to AsyncStorage
 */
export const setCurrentMode = async (mode: UserMode): Promise<void> => {
  try {
    if (!isValidMode(mode)) {
      throw new Error(`Invalid mode: ${mode}`);
    }
    
    await AsyncStorage.setItem(MODE_STORAGE_KEY, mode);
    console.log(`✅ Mode set to: ${mode}`);
  } catch (error) {
    console.error('❌ Error setting mode:', error);
    throw error;
  }
};

/**
 * Check if user has access to a specific feature
 * Uses current mode if not provided
 */
export const hasFeatureAccess = async (
  feature: Feature,
  mode?: UserMode
): Promise<boolean> => {
  try {
    const currentMode = mode || await getCurrentMode();
    const allowedFeatures = FEATURE_MATRIX[currentMode];
    
    return allowedFeatures.includes(feature);
  } catch (error) {
    console.error('❌ Error checking feature access:', error);
    return false;
  }
};

/**
 * Get list of available features for a mode
 * Uses current mode if not provided
 */
export const getAvailableFeatures = async (mode?: UserMode): Promise<Feature[]> => {
  try {
    const currentMode = mode || await getCurrentMode();
    return FEATURE_MATRIX[currentMode];
  } catch (error) {
    console.error('❌ Error getting available features:', error);
    return [];
  }
};

/**
 * Check if current mode is Admin
 * Used for protecting admin-only features
 */
export const requireAdminAccess = async (): Promise<boolean> => {
  try {
    const currentMode = await getCurrentMode();
    return currentMode === 'Admin';
  } catch (error) {
    console.error('❌ Error checking admin access:', error);
    return false;
  }
};

/**
 * Switch to a new mode
 * Requires PIN verification for Admin and Resident modes
 *
 * @param newMode - The mode to switch to
 * @param pin - PIN (required when switching to Admin or Resident)
 * @returns true if switch successful, false otherwise
 */
export const switchMode = async (
  newMode: UserMode,
  pin?: string
): Promise<boolean> => {
  try {
    // Validate mode
    if (!isValidMode(newMode)) {
      console.error('❌ Invalid mode:', newMode);
      return false;
    }

    // If switching to Admin, verify Admin PIN
    if (newMode === 'Admin') {
      if (!pin) {
        console.error('❌ PIN required for Admin mode');
        return false;
      }

      const isPINValid = await verifyAdminPIN(pin);
      if (!isPINValid) {
        console.error('❌ Invalid Admin PIN');
        return false;
      }
    }

    // If switching to Resident, verify Resident PIN
    if (newMode === 'Resident') {
      if (!pin) {
        console.error('❌ PIN required for Resident mode');
        return false;
      }

      const isPINValid = await verifyResidentPIN(pin);
      if (!isPINValid) {
        console.error('❌ Invalid Resident PIN');
        return false;
      }
    }

    // Security mode doesn't require PIN

    // Switch mode
    await setCurrentMode(newMode);
    console.log(`✅ Successfully switched to ${newMode} mode`);
    return true;
  } catch (error) {
    console.error('❌ Error switching mode:', error);
    return false;
  }
};

/**
 * Get mode configuration
 * Returns display information for a mode
 */
export const getModeInfo = (mode: UserMode): ModeConfig => {
  return MODE_CONFIGS[mode];
};

/**
 * Get all mode configurations
 * Returns array of all mode configs
 */
export const getAllModeConfigs = (): ModeConfig[] => {
  return Object.values(MODE_CONFIGS);
};

/**
 * Reset mode to default (Resident)
 * Used for logout or reset functionality
 */
export const resetMode = async (): Promise<void> => {
  try {
    await setCurrentMode(DEFAULT_MODE);
    console.log('✅ Mode reset to default (Resident)');
  } catch (error) {
    console.error('❌ Error resetting mode:', error);
    throw error;
  }
};

/**
 * Validate if a string is a valid UserMode
 */
const isValidMode = (mode: string): boolean => {
  return mode === 'Resident' || mode === 'Security' || mode === 'Admin';
};

/**
 * Check multiple features at once
 * Returns true only if ALL features are accessible
 */
export const hasAllFeatures = async (
  features: Feature[],
  mode?: UserMode
): Promise<boolean> => {
  try {
    const currentMode = mode || await getCurrentMode();
    const allowedFeatures = FEATURE_MATRIX[currentMode];
    
    return features.every(feature => allowedFeatures.includes(feature));
  } catch (error) {
    console.error('❌ Error checking multiple features:', error);
    return false;
  }
};

/**
 * Check if any of the provided features are accessible
 * Returns true if AT LEAST ONE feature is accessible
 */
export const hasAnyFeature = async (
  features: Feature[],
  mode?: UserMode
): Promise<boolean> => {
  try {
    const currentMode = mode || await getCurrentMode();
    const allowedFeatures = FEATURE_MATRIX[currentMode];
    
    return features.some(feature => allowedFeatures.includes(feature));
  } catch (error) {
    console.error('❌ Error checking any feature:', error);
    return false;
  }
};

