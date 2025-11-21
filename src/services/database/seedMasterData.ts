/**
 * Seed Master Data Script
 * Populates the database with property master data:
 * - Apartment Building (5 floors with units 01-18 per floor)
 * - 7 Villas
 */

import { addBuilding, addFloor, addUnit } from './propertyService';
import { seedCommonAreas } from './seedCommonAreas';
import type { BuildingType } from '../../types';

/**
 * Unit configuration based on the spreadsheet
 */
const UNIT_TYPES: { [key: string]: string } = {
  '01': 'A',
  '02': 'A',
  '03': 'A',
  '04': 'B',
  '05': 'B',
  '06': 'B',
  '07': 'B',
  '08': 'B',
  '09': 'B',
  '10': 'B&C',
  '11': 'B&C',
  '12': 'B&C',
  '13': 'B&C',
  '14': 'B&C',
  '15': 'B&C',
  '16': 'B&C',
  '17': 'A',
  '18': 'A',
};

/**
 * Seed apartment building data
 */
const seedApartmentBuilding = async (): Promise<void> => {
  console.log('🏢 Seeding Apartment Building...');
  
  try {
    // Create the apartment building
    const buildingId = await addBuilding({
      name: 'Main Apartment Building',
      type: 'Apartment' as BuildingType,
      description: '5-floor apartment building with 18 units per floor',
    });

    console.log(`✅ Created building: Main Apartment Building (ID: ${buildingId})`);

    // Create 5 floors
    for (let floorNum = 1; floorNum <= 5; floorNum++) {
      const floorId = await addFloor({
        building_id: buildingId,
        floor_number: floorNum,
        floor_name: `Floor ${floorNum}`,
      });

      console.log(`  ✅ Created Floor ${floorNum} (ID: ${floorId})`);

      // Create 18 units per floor (01-18)
      for (let unitNum = 1; unitNum <= 18; unitNum++) {
        const unitNumStr = unitNum.toString().padStart(2, '0');
        const unitNumber = `${floorNum}${unitNumStr}`;
        const unitType = UNIT_TYPES[unitNumStr];

        await addUnit({
          building_id: buildingId,
          floor_id: floorId,
          unit_number: unitNumber,
          unit_type: unitType,
          is_occupied: false,
        });

        console.log(`    ✅ Created Unit ${unitNumber} (Type: ${unitType})`);
      }
    }

    console.log('✅ Apartment building seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding apartment building:', error);
    throw error;
  }
};

/**
 * Seed villa data
 */
const seedVillas = async (): Promise<void> => {
  console.log('🏡 Seeding Villas...');
  
  try {
    // Create the villa building/section
    const buildingId = await addBuilding({
      name: 'Villa Section',
      type: 'Villa' as BuildingType,
      description: 'Standalone villa units',
    });

    console.log(`✅ Created building: Villa Section (ID: ${buildingId})`);

    // Create 7 villas
    for (let villaNum = 1; villaNum <= 7; villaNum++) {
      await addUnit({
        building_id: buildingId,
        floor_id: undefined, // Villas don't have floors
        unit_number: `Villa-${villaNum}`,
        unit_type: 'Villa',
        is_occupied: false,
      });

      console.log(`  ✅ Created Villa-${villaNum}`);
    }

    console.log('✅ Villas seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding villas:', error);
    throw error;
  }
};

/**
 * Main seed function
 */
export const seedMasterData = async (): Promise<void> => {
  console.log('🌱 Starting master data seeding...');
  console.log('================================================');

  try {
    await seedApartmentBuilding();
    console.log('');
    await seedVillas();
    console.log('');
    await seedCommonAreas();
    console.log('================================================');
    console.log('✅ Master data seeding completed successfully!');
    console.log('');
    console.log('📊 Summary:');
    console.log('  - 1 Apartment Building (5 floors, 90 units)');
    console.log('  - 7 Villas');
    console.log('  - 3 Common Areas (Office, Community Hall, Watchman Room)');
    console.log('  - Total: 97 units + 3 common areas');
  } catch (error) {
    console.error('❌ Error seeding master data:', error);
    throw error;
  }
};

export default seedMasterData;

