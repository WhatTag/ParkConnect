# Master Data SQL Queries

This document contains useful SQL queries to inspect and verify the property master data in ParkConnect+.

## Database Tables

### BUILDINGS
Stores building information (Apartment buildings and Villa sections)

### FLOORS
Stores floor information for apartment buildings

### UNITS
Stores individual units (apartments and villas)

## Useful Queries

### View All Buildings
```sql
SELECT * FROM BUILDINGS ORDER BY name;
```

### View All Floors with Building Names
```sql
SELECT 
  f.id,
  f.floor_number,
  f.floor_name,
  b.name as building_name
FROM FLOORS f
INNER JOIN BUILDINGS b ON f.building_id = b.id
ORDER BY b.name, f.floor_number;
```

### View All Units with Building and Floor Info
```sql
SELECT 
  u.id,
  u.unit_number,
  u.unit_type,
  u.is_occupied,
  b.name as building_name,
  f.floor_name
FROM UNITS u
INNER JOIN BUILDINGS b ON u.building_id = b.id
LEFT JOIN FLOORS f ON u.floor_id = f.id
ORDER BY b.name, u.unit_number;
```

### Count Units by Building
```sql
SELECT 
  b.name as building_name,
  b.type as building_type,
  COUNT(u.id) as unit_count
FROM BUILDINGS b
LEFT JOIN UNITS u ON b.id = u.building_id
GROUP BY b.id, b.name, b.type
ORDER BY b.name;
```

### Count Units by Floor
```sql
SELECT 
  f.floor_name,
  COUNT(u.id) as unit_count
FROM FLOORS f
LEFT JOIN UNITS u ON f.id = u.floor_id
GROUP BY f.id, f.floor_name
ORDER BY f.floor_number;
```

### View Units by Type
```sql
SELECT 
  unit_type,
  COUNT(*) as count
FROM UNITS
WHERE building_id = 1  -- Apartment building
GROUP BY unit_type
ORDER BY unit_type;
```

### View All Villas
```sql
SELECT 
  u.unit_number,
  u.is_occupied,
  u.owner_name,
  u.owner_phone
FROM UNITS u
INNER JOIN BUILDINGS b ON u.building_id = b.id
WHERE b.type = 'Villa'
ORDER BY u.unit_number;
```

### View Units on a Specific Floor
```sql
SELECT 
  u.unit_number,
  u.unit_type,
  u.is_occupied
FROM UNITS u
INNER JOIN FLOORS f ON u.floor_id = f.id
WHERE f.floor_number = 1  -- Change to desired floor number
ORDER BY u.unit_number;
```

### View Occupied vs Vacant Units
```sql
SELECT 
  CASE WHEN is_occupied = 1 THEN 'Occupied' ELSE 'Vacant' END as status,
  COUNT(*) as count
FROM UNITS
GROUP BY is_occupied;
```

## Master Data Summary

### Expected Data Structure

**Apartment Building:**
- Name: "Main Apartment Building"
- Type: Apartment
- Floors: 5 (Floor 1 through Floor 5)
- Units per floor: 18 (01-18)
- Total apartment units: 90

**Unit Types:**
- Type A: Units 01, 02, 03, 17, 18 (5 per floor)
- Type B: Units 04, 05, 06, 07, 08, 09 (6 per floor)
- Type B&C: Units 10, 11, 12, 13, 14, 15, 16 (7 per floor)

**Villas:**
- Name: "Villa Section"
- Type: Villa
- Units: Villa-1 through Villa-7
- Total villa units: 7

**Grand Total: 97 units**

## Verification Queries

### Verify Total Unit Count
```sql
SELECT COUNT(*) as total_units FROM UNITS;
-- Expected: 97
```

### Verify Apartment Unit Count
```sql
SELECT COUNT(*) as apartment_units 
FROM UNITS u
INNER JOIN BUILDINGS b ON u.building_id = b.id
WHERE b.type = 'Apartment';
-- Expected: 90
```

### Verify Villa Count
```sql
SELECT COUNT(*) as villa_count 
FROM UNITS u
INNER JOIN BUILDINGS b ON u.building_id = b.id
WHERE b.type = 'Villa';
-- Expected: 7
```

### Verify Floor Count
```sql
SELECT COUNT(*) as floor_count FROM FLOORS;
-- Expected: 5
```

### Verify Building Count
```sql
SELECT COUNT(*) as building_count FROM BUILDINGS;
-- Expected: 2
```

