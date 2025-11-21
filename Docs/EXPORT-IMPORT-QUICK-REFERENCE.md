# Export/Import Quick Reference Guide

**Version:** 38.0  
**Last Updated:** 2025-11-18

---

## 📤 Export Data

### **Export Scopes Available:**

| Scope | Description | Tables Included |
|-------|-------------|-----------------|
| **Full** | Complete database backup | Buildings, Floors, Units, Residents, Vehicles, Visitors, Staff, Common Areas |
| **Residents** | Only occupied units | Units (occupied only) |
| **Vehicles** | Only vehicles | Vehicles |
| **Visitors** | Only visitors | Visitors |
| **Staff** | Only staff | Staff |

### **Export File Format:**

**Excel (.xlsx) with multiple sheets:**
- `Metadata` - Export information (date, time, version, record counts)
- `Vehicles` - All vehicle records
- `Residents` - Occupied unit records
- `Visitors` - Visitor records
- `Staff` - Staff records
- `Buildings` - Building records (Full export only)
- `Floors` - Floor records (Full export only)
- `Units` - All unit records (Full export only)
- `Common Areas` - Common area records (Full export only)

### **Export Location:**
```
/storage/emulated/0/Download/ParkConnect/
ParkConnect_Export_{Scope}_{Timestamp}.xlsx
```

---

## 📥 Import Data

### **Import Modes:**

| Mode | Behavior | Use Case |
|------|----------|----------|
| **Merge** | Add new + Update existing | Update existing data with changes |
| **Append** | Add new only, skip existing | Add new records without modifying existing |
| **Replace** | Delete all + Import fresh | Complete database restore |

### **Import Process:**

1. **Backup Created** (Replace mode only)
   - Automatic backup before clearing data
   - Saved to: `ParkConnect_Backup_BeforeImport_{Timestamp}.xlsx`

2. **File Validation**
   - Checks file format (.xlsx)
   - Validates sheet structure
   - Validates required fields

3. **Data Validation**
   - Required fields checked
   - Format validation (phone, vehicle number, unit number)
   - Enum validation (vehicle_type, category)

4. **Transaction Processing**
   - All imports in single transaction
   - Rollback on any error
   - No partial imports

5. **Result Report**
   - Records imported
   - Records updated
   - Records skipped
   - Validation errors

---

## 🚗 Vehicle Data Fields

### **Required Fields:**
- `vehicle_number` - Unique vehicle registration number
- `owner_name` - Owner/driver name
- `phone` - Contact phone number (10 digits)
- `apartment_number` - Unit number or address

### **Optional Fields:**
- `vehicle_type` - '2W' or '4W' (default: '4W')
- `category` - 'Owner', 'Visitor', or 'Staff' (default: 'Owner')
- `visiting_unit_id` - ID of unit being visited (for visitors)
- `staff_id` - ID of staff member (for staff vehicles)
- `notes` - Additional notes

### **Computed Fields (Export Only):**
- `unit_number` - Resolved unit number from visiting_unit_id or apartment_number

### **System Fields:**
- `id` - Auto-generated unique ID
- `created_at` - Timestamp when record was created
- `updated_at` - Timestamp when record was last updated

---

## 🏠 Resident Data Fields

### **Required Fields:**
- `unit_number` - Unit number (101-518 or Villa-1 to Villa-7)
- `building_id` - Building ID

### **Optional Fields:**
- `floor_id` - Floor ID (for apartments)
- `unit_type` - Unit type description
- `is_occupied` - 1 if occupied, 0 if vacant
- `owner_name` - Resident name
- `owner_phone` - Resident phone number

### **Computed Fields (Export Only):**
- `building_name` - Building name from building_id
- `floor_name` - Floor name from floor_id

---

## 👥 Visitor Data Fields

### **Required Fields:**
- `visitor_name` - Visitor name
- `check_in_time` - Check-in timestamp

### **Optional Fields:**
- `visitor_phone` - Visitor phone number
- `vehicle_id` - ID of visitor's vehicle
- `host_unit_id` - ID of unit being visited
- `host_name` - Host name
- `check_out_time` - Check-out timestamp
- `purpose` - Purpose of visit

### **Computed Fields (Export Only):**
- `vehicle_number` - Vehicle number from vehicle_id
- `host_unit_number` - Unit number from host_unit_id

---

## 👷 Staff Data Fields

### **Required Fields:**
- `staff_name` - Staff member name
- `staff_phone` - Staff phone number
- `staff_role` - Staff role/position

### **Optional Fields:**
- `common_area_id` - ID of assigned common area

### **Computed Fields (Export Only):**
- `common_area_name` - Common area name from common_area_id

---

## ✅ Validation Rules

### **Vehicle Number:**
- Must contain both letters and numbers
- Format: XX00XX0000 or similar
- Example: MH12AB1234

### **Phone Number:**
- Must be 10 digits
- Format: 9876543210
- Warning if not 10 digits

### **Unit Number:**
- Apartments: 101-518
- Villas: Villa-1 to Villa-7
- Warning if format doesn't match

### **Vehicle Type:**
- Must be '2W' or '4W'
- Error if invalid value

### **Category:**
- Must be 'Owner', 'Visitor', or 'Staff'
- Error if invalid value

---

## 🔧 Troubleshooting

### **Export Fails:**
- ✅ Check storage permissions
- ✅ Ensure sufficient storage space
- ✅ Check if Downloads folder exists

### **Import Fails:**
- ✅ Verify file is .xlsx format
- ✅ Check required fields are present
- ✅ Validate data formats (phone, vehicle number)
- ✅ Check for duplicate vehicle numbers
- ✅ Review validation error messages

### **Validation Errors:**
- 🔴 **Error** - Import will fail, must fix
- 🟡 **Warning** - Import will proceed, but data may be invalid
- 🔵 **Info** - Informational message, no action needed

---

## 📊 Best Practices

### **Before Export:**
1. ✅ Verify data is up-to-date
2. ✅ Check for any pending changes
3. ✅ Choose appropriate export scope

### **Before Import:**
1. ✅ **ALWAYS** create a backup first
2. ✅ Validate Excel file structure
3. ✅ Check for required fields
4. ✅ Review data for accuracy
5. ✅ Use "Merge" mode for updates
6. ✅ Use "Replace" mode only for full restore

### **After Import:**
1. ✅ Review import results
2. ✅ Check record counts
3. ✅ Verify critical data (vehicles, residents)
4. ✅ Test app functionality
5. ✅ Keep backup file until verified

---

## 🆘 Emergency Recovery

### **If Import Fails:**
1. Check error messages in import result
2. Fix validation errors in Excel file
3. Try import again

### **If Data Lost After Replace:**
1. Locate backup file: `ParkConnect_Backup_BeforeImport_{Timestamp}.xlsx`
2. Import backup using "Replace" mode
3. All data will be restored

### **If Backup Not Created:**
1. Check Downloads/ParkConnect folder for recent exports
2. Import most recent export file
3. May lose recent changes since last export

---

## 📞 Support

For issues or questions:
1. Check validation error messages
2. Review this quick reference guide
3. Check detailed documentation in `Docs/` folder
4. Contact development team

---

**Version 38.0 - Export/Import System Fully Compatible** ✅

