/**
 * Initialize Master Data Utility
 * Checks if master data exists and seeds it if needed
 */

import { getAllBuildings } from '../services/database/propertyService';
import { seedMasterData } from '../services/database/seedMasterData';

/**
 * Check if master data has been initialized
 */
export const isMasterDataInitialized = async (): Promise<boolean> => {
  try {
    const buildings = await getAllBuildings();
    return buildings.length > 0;
  } catch (error) {
    console.error('❌ Error checking master data:', error);
    return false;
  }
};

/**
 * Initialize master data if not already done
 */
export const initializeMasterDataIfNeeded = async (): Promise<void> => {
  try {
    const isInitialized = await isMasterDataInitialized();
    
    if (!isInitialized) {
      console.log('📋 Master data not found. Initializing...');
      await seedMasterData();
      console.log('✅ Master data initialized successfully!');
    } else {
      console.log('✅ Master data already initialized.');
    }
  } catch (error) {
    console.error('❌ Error initializing master data:', error);
    throw error;
  }
};

/**
 * Force re-seed master data (for testing/reset)
 */
export const forceSeedMasterData = async (): Promise<void> => {
  try {
    console.log('🔄 Force re-seeding master data...');
    await seedMasterData();
    console.log('✅ Master data re-seeded successfully!');
  } catch (error) {
    console.error('❌ Error re-seeding master data:', error);
    throw error;
  }
};

export default {
  isMasterDataInitialized,
  initializeMasterDataIfNeeded,
  forceSeedMasterData,
};

