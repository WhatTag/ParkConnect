/**
 * Seed Common Areas Master Data
 * Creates the fixed common areas for Potlapally Residency
 */

import { addCommonArea, getAllCommonAreas } from './commonAreaService';
import type { CommonAreaType } from '../../types';

/**
 * Seed common areas if they don't exist
 */
export const seedCommonAreas = async (): Promise<void> => {
  try {
    // Check if common areas already exist
    const existingAreas = await getAllCommonAreas();
    
    if (existingAreas.length > 0) {
      console.log('✅ Common areas already seeded');
      return;
    }
    
    console.log('🌱 Seeding common areas...');
    
    // Define the 3 common areas
    const commonAreas: Array<{ name: string; type: CommonAreaType; description: string }> = [
      {
        name: 'Apartment Office',
        type: 'Office',
        description: 'Main administrative office for Potlapally Residency',
      },
      {
        name: 'Community Hall',
        type: 'CommunityHall',
        description: 'Community gathering space for events and meetings',
      },
      {
        name: 'Watchman Room',
        type: 'WatchmanRoom',
        description: 'Security staff quarters and monitoring station',
      },
    ];
    
    // Add each common area
    for (const area of commonAreas) {
      await addCommonArea(area);
      console.log(`  ✅ Added: ${area.name}`);
    }
    
    console.log('✅ Common areas seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding common areas:', error);
    throw error;
  }
};

export default seedCommonAreas;

