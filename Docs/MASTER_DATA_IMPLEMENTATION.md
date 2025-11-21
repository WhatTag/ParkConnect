# Master Data Implementation Guide

## Overview

The ParkConnect+ property master data system has been successfully implemented to manage the property structure consisting of:
- **1 Apartment Building** with 5 floors and 18 units per floor (90 total units)
- **7 Standalone Villas**
- **Total: 97 units**

## Database Schema

### New Tables

#### BUILDINGS
Stores building/property information
```sql
CREATE TABLE BUILDINGS (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  type TEXT CHECK(type IN ('Apartment', 'Villa')) NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### FLOORS
Stores floor information for apartment buildings
```sql
CREATE TABLE FLOORS (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  building_id INTEGER NOT NULL,
  floor_number INTEGER NOT NULL,
  floor_name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (building_id) REFERENCES BUILDINGS(id) ON DELETE CASCADE,
  UNIQUE(building_id, floor_number)
);
```

#### UNITS
Stores individual units (apartments and villas)
```sql
CREATE TABLE UNITS (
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
```

## TypeScript Types

New types added to `src/types/index.ts`:
- `BuildingType`: 'Apartment' | 'Villa'
- `Building`: Building entity interface
- `BuildingInput`: Input for creating buildings
- `Floor`: Floor entity interface
- `FloorInput`: Input for creating floors
- `Unit`: Unit entity interface
- `UnitInput`: Input for creating units

## Services

### Property Service (`src/services/database/propertyService.ts`)

Provides CRUD operations for property master data:

**Building Operations:**
- `addBuilding(building: BuildingInput): Promise<number>`
- `getAllBuildings(): Promise<Building[]>`
- `getBuildingById(id: number): Promise<Building | null>`

**Floor Operations:**
- `addFloor(floor: FloorInput): Promise<number>`
- `getFloorsByBuilding(buildingId: number): Promise<Floor[]>`

**Unit Operations:**
- `addUnit(unit: UnitInput): Promise<number>`
- `getAllUnits(): Promise<Unit[]>`
- `getUnitsByBuilding(buildingId: number): Promise<Unit[]>`
- `getUnitsByFloor(floorId: number): Promise<Unit[]>`
- `getUnitByNumber(unitNumber: string): Promise<Unit | null>`

### Seed Data Service (`src/services/database/seedMasterData.ts`)

Populates the database with initial property master data:
- `seedMasterData(): Promise<void>` - Main seeding function

## Property Structure

### Apartment Building
- **Building Name:** "Main Apartment Building"
- **Type:** Apartment
- **Floors:** 5 (numbered 1-5)
- **Units per Floor:** 18 (numbered 01-18)
- **Total Units:** 90

### Unit Naming Convention
Format: `{FloorNumber}{UnitNumber}`
- Floor 1: 101, 102, 103, ..., 118
- Floor 2: 201, 202, 203, ..., 218
- Floor 3: 301, 302, 303, ..., 318
- Floor 4: 401, 402, 403, ..., 418
- Floor 5: 501, 502, 503, ..., 518

### Unit Types
Based on the provided spreadsheet:
- **Type A:** Units 01, 02, 03, 17, 18 (5 units per floor)
- **Type B:** Units 04, 05, 06, 07, 08, 09 (6 units per floor)
- **Type B&C:** Units 10, 11, 12, 13, 14, 15, 16 (7 units per floor)

### Villas
- **Building Name:** "Villa Section"
- **Type:** Villa
- **Units:** Villa-1, Villa-2, Villa-3, Villa-4, Villa-5, Villa-6, Villa-7
- **Total Units:** 7

## Automatic Initialization

The master data is automatically initialized when the app starts:

**App.tsx:**
```typescript
import { initializeMasterDataIfNeeded } from './src/utils/initializeMasterData';

const initializeApp = async () => {
  await getDatabase();
  await initializeMasterDataIfNeeded(); // Auto-seeds if not already done
};
```

## Manual Management

### Settings Screen Integration

The Settings screen includes master data management options:

1. **View Master Data** - Shows building and unit counts
2. **Re-seed Master Data** - Re-populates the property data (useful for testing/reset)

### Utility Functions (`src/utils/initializeMasterData.ts`)

- `isMasterDataInitialized(): Promise<boolean>` - Check if data exists
- `initializeMasterDataIfNeeded(): Promise<void>` - Initialize only if needed
- `forceSeedMasterData(): Promise<void>` - Force re-seed (for testing)

## Verification

### Check Logs
After app launch, check the React Native logs for:
```
🌱 Starting master data seeding...
✅ Created building: Main Apartment Building (ID: 1)
✅ Created Floor 1 (ID: 1)
✅ Created Unit 101 (Type: A)
...
✅ Master data seeding completed successfully!
📊 Summary:
  - 1 Apartment Building (5 floors, 90 units)
  - 7 Villas
  - Total: 97 units
```

### SQL Queries
See `docs/MASTER_DATA_QUERIES.md` for useful verification queries.

## Files Modified/Created

### Modified Files:
1. `src/services/database/db.ts` - Added BUILDINGS, FLOORS, UNITS tables
2. `src/types/index.ts` - Added property master data types
3. `src/services/database/index.ts` - Exported property service
4. `App.tsx` - Added auto-initialization
5. `src/screens/SettingsScreen.tsx` - Added master data management UI

### New Files:
1. `src/services/database/propertyService.ts` - Property CRUD operations
2. `src/services/database/seedMasterData.ts` - Seed data script
3. `src/utils/initializeMasterData.ts` - Initialization utilities
4. `docs/MASTER_DATA_QUERIES.md` - SQL query reference
5. `docs/MASTER_DATA_IMPLEMENTATION.md` - This document

## Future Enhancements

Potential improvements for the master data system:

1. **Unit Occupancy Management** - UI to mark units as occupied/vacant
2. **Owner Assignment** - Link units to resident owners
3. **Parking Slot Assignment** - Assign parking slots to units
4. **Unit Search** - Search and filter units by building, floor, type
5. **Import/Export** - Import unit data from CSV/Excel
6. **Validation** - Validate apartment numbers against master data when adding vehicles

## Testing

The master data has been successfully tested:
- ✅ Database schema created
- ✅ Auto-seeding on app launch
- ✅ 97 units created (90 apartments + 7 villas)
- ✅ Correct unit naming and types
- ✅ Settings screen integration
- ✅ Re-seed functionality

## Support

For questions or issues with the master data system, refer to:
- SQL queries: `docs/MASTER_DATA_QUERIES.md`
- Service documentation: `src/services/database/propertyService.ts`
- Seed script: `src/services/database/seedMasterData.ts`

