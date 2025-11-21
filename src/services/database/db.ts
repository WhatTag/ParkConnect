/**
 * SQLite Database Initialization and Configuration
 * Handles database connection, table creation, and schema management
 */

import SQLite from 'react-native-sqlite-storage';

// Enable debugging in development
SQLite.DEBUG(true);
SQLite.enablePromise(true);

const DATABASE_NAME = 'parkconnect.db';
const DATABASE_VERSION = '1.0';
const DATABASE_DISPLAY_NAME = 'ParkConnect+ Database';
const DATABASE_SIZE = 200000;

let databaseInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Get or create database instance (Singleton pattern)
 */
export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (databaseInstance) {
    return databaseInstance;
  }

  try {
    databaseInstance = await SQLite.openDatabase({
      name: DATABASE_NAME,
      location: 'default',
    });

    console.log('✅ Database opened successfully');
    await initializeTables();
    return databaseInstance;
  } catch (error) {
    console.error('❌ Error opening database:', error);
    throw error;
  }
};

/**
 * Initialize all database tables
 */
const initializeTables = async (): Promise<void> => {
  const db = databaseInstance;
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    // Create BUILDINGS table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS BUILDINGS (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        type TEXT CHECK(type IN ('Apartment', 'Villa')) NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create FLOORS table (for apartment buildings)
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS FLOORS (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        building_id INTEGER NOT NULL,
        floor_number INTEGER NOT NULL,
        floor_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (building_id) REFERENCES BUILDINGS(id) ON DELETE CASCADE,
        UNIQUE(building_id, floor_number)
      );
    `);

    // Create UNITS table (apartments and villas)
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS UNITS (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        building_id INTEGER NOT NULL,
        floor_id INTEGER,
        unit_number TEXT NOT NULL,
        unit_type TEXT,
        is_occupied INTEGER DEFAULT 0,
        owner_name TEXT,
        owner_phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (building_id) REFERENCES BUILDINGS(id) ON DELETE CASCADE,
        FOREIGN KEY (floor_id) REFERENCES FLOORS(id) ON DELETE SET NULL,
        UNIQUE(building_id, unit_number)
      );
    `);

    // Create index on building_id for faster lookups
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_units_building_id
      ON UNITS(building_id);
    `);

    // Create index on floor_id for faster lookups
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_units_floor_id
      ON UNITS(floor_id);
    `);

    // Create COMMON_AREAS table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS COMMON_AREAS (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        type TEXT CHECK(type IN ('Office', 'CommunityHall', 'WatchmanRoom')) NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create STAFF table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS STAFF (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        role TEXT CHECK(role IN ('Security', 'Maintenance', 'Housekeeping', 'Other')) NOT NULL,
        common_area_id INTEGER,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (common_area_id) REFERENCES COMMON_AREAS(id) ON DELETE SET NULL
      );
    `);

    // Create index on common_area_id for faster lookups
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_staff_common_area_id
      ON STAFF(common_area_id);
    `);

    // Create VEHICLES table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS VEHICLES (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_number TEXT UNIQUE NOT NULL,
        owner_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        apartment_number TEXT NOT NULL,
        vehicle_type TEXT CHECK(vehicle_type IN ('2W', '4W')) NOT NULL,
        category TEXT CHECK(category IN ('Owner', 'Visitor', 'Staff')) NOT NULL,
        visiting_unit_id INTEGER,
        staff_id INTEGER,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (visiting_unit_id) REFERENCES UNITS(id) ON DELETE SET NULL,
        FOREIGN KEY (staff_id) REFERENCES STAFF(id) ON DELETE CASCADE
      );
    `);

    // Create index on vehicle_number for faster lookups
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_vehicle_number 
      ON VEHICLES(vehicle_number);
    `);

    // Create index on category for filtering
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_category
      ON VEHICLES(category);
    `);

    // Create index on visiting_unit_id for faster lookups
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_visiting_unit
      ON VEHICLES(visiting_unit_id);
    `);

    // Create index on staff_id for faster lookups
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_staff_id
      ON VEHICLES(staff_id);
    `);

    // Create VISIT_LOG table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS VISIT_LOG (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER NOT NULL,
        entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        exit_time DATETIME,
        FOREIGN KEY (vehicle_id) REFERENCES VEHICLES(id) ON DELETE CASCADE
      );
    `);

    // Create index on vehicle_id for faster joins
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_visit_vehicle_id 
      ON VISIT_LOG(vehicle_id);
    `);

    // Create index on exit_time to find active visitors
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_exit_time 
      ON VISIT_LOG(exit_time);
    `);

    // Create SETTINGS table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS SETTINGS (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    console.log('✅ All tables created successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

/**
 * Close database connection
 */
export const closeDatabase = async (): Promise<void> => {
  if (databaseInstance) {
    try {
      await databaseInstance.close();
      databaseInstance = null;
      console.log('✅ Database closed successfully');
    } catch (error) {
      console.error('❌ Error closing database:', error);
      throw error;
    }
  }
};

/**
 * Drop all tables (use with caution - for testing only)
 */
export const dropAllTables = async (): Promise<void> => {
  const db = await getDatabase();
  try {
    // Drop tables in reverse order of dependencies
    await db.executeSql('DROP TABLE IF EXISTS VISIT_LOG;');
    await db.executeSql('DROP TABLE IF EXISTS VEHICLES;');
    await db.executeSql('DROP TABLE IF EXISTS STAFF;');
    await db.executeSql('DROP TABLE IF EXISTS COMMON_AREAS;');
    await db.executeSql('DROP TABLE IF EXISTS UNITS;');
    await db.executeSql('DROP TABLE IF EXISTS FLOORS;');
    await db.executeSql('DROP TABLE IF EXISTS BUILDINGS;');
    await db.executeSql('DROP TABLE IF EXISTS SETTINGS;');
    console.log('✅ All tables dropped successfully');
  } catch (error) {
    console.error('❌ Error dropping tables:', error);
    throw error;
  }
};

/**
 * Reset database (drop and recreate all tables)
 */
export const resetDatabase = async (): Promise<void> => {
  await dropAllTables();
  await initializeTables();
  console.log('✅ Database reset successfully');
};

export default {
  getDatabase,
  closeDatabase,
  dropAllTables,
  resetDatabase,
};

