# New Components Integration Guide

## 🎯 **How to Use New Phase 5 Components**

This guide shows how to integrate the newly created components into existing screens.

---

## 1. **EmptyState Component**

### **In DirectoryScreen.tsx**

Replace the current empty state with the new component:

```typescript
import { EmptyState } from '../components/common';

// Replace existing empty state rendering
const renderEmpty = () => (
  <EmptyState
    icon="car-off"
    title="No Vehicles Found"
    message={
      searchQuery || categoryFilter || typeFilter
        ? 'Try adjusting your search or filters'
        : 'Add your first vehicle to get started'
    }
    actionLabel={!searchQuery && !categoryFilter && !typeFilter ? 'Add Vehicle' : undefined}
    onAction={() => navigation.navigate('AddVehicle', { mode: 'add' })}
  />
);
```

### **In VisitorScreen.tsx**

```typescript
import { EmptyState } from '../components/common';

const renderEmpty = () => (
  <EmptyState
    icon="account-off"
    title="No Active Visitors"
    message="There are no visitors currently in the premises"
    actionLabel="Add Visitor"
    onAction={() => navigation.navigate('AddVehicle', { mode: 'add', category: 'Visitor' })}
    iconColor={theme.colors.accent}
  />
);
```

---

## 2. **FloatingActionButton Component**

### **In DirectoryScreen.tsx**

Replace the current FAB with the new component:

```typescript
import { FloatingActionButton } from '../components/common';

// At the end of the component, before closing View
<FloatingActionButton
  icon="plus"
  onPress={() => navigation.navigate('AddVehicle', { mode: 'add' })}
/>
```

### **In VisitorScreen.tsx**

```typescript
import { FloatingActionButton } from '../components/common';

<FloatingActionButton
  icon="account-plus"
  color={theme.colors.accent}
  onPress={() => navigation.navigate('AddVehicle', { mode: 'add', category: 'Visitor' })}
/>
```

---

## 3. **VehicleInfoRow Component**

### **In VehicleDetailsScreen.tsx**

Replace individual info displays with VehicleInfoRow:

```typescript
import { VehicleInfoRow } from '../components/common';
import { Linking } from 'react-native';

// Vehicle information section
<View style={styles.infoSection}>
  <VehicleInfoRow
    icon="card-account-details"
    label="Owner Name"
    value={vehicle.owner_name}
  />

  <VehicleInfoRow
    icon="phone"
    label="Phone Number"
    value={vehicle.phone}
    onPress={() => Linking.openURL(`tel:${vehicle.phone}`)}
    iconColor={theme.colors.success}
  />

  <VehicleInfoRow
    icon="home"
    label="Apartment"
    value={vehicle.apartment_number}
  />

  <VehicleInfoRow
    icon="car"
    label="Vehicle Type"
    value={vehicle.vehicle_type === '2W' ? 'Two Wheeler' : 'Four Wheeler'}
  />

  <VehicleInfoRow
    icon="tag"
    label="Category"
    value={vehicle.category}
    valueStyle={{
      color: vehicle.category === 'Owner' ? theme.colors.primary : theme.colors.accent
    }}
  />

  {vehicle.notes && (
    <VehicleInfoRow
      icon="note-text"
      label="Notes"
      value={vehicle.notes}
    />
  )}

  <VehicleInfoRow
    icon="calendar"
    label="Registered On"
    value={formatDateOnly(vehicle.created_at)}
    showDivider={false}
  />
</View>
```

---

## 4. **ConfirmDialog Component**

### **In VehicleDetailsScreen.tsx**

Add delete confirmation dialog:

```typescript
import { ConfirmDialog } from '../components/common';
import { useState } from 'react';

// Add state
const [showDeleteDialog, setShowDeleteDialog] = useState(false);

// Delete handler
const handleDeleteConfirm = async () => {
  setShowDeleteDialog(false);
  try {
    await deleteVehicle(vehicle.id);
    Alert.alert('Success', 'Vehicle deleted successfully');
    navigation.goBack();
  } catch (error) {
    Alert.alert('Error', 'Failed to delete vehicle');
  }
};

// In render
<ConfirmDialog
  visible={showDeleteDialog}
  title="Delete Vehicle"
  message={`Are you sure you want to delete ${vehicle.vehicle_number}? This action cannot be undone.`}
  confirmText="Delete"
  cancelText="Cancel"
  destructive={true}
  onConfirm={handleDeleteConfirm}
  onCancel={() => setShowDeleteDialog(false)}
/>

// Delete button
<Button
  title="Delete Vehicle"
  onPress={() => setShowDeleteDialog(true)}
  variant="outline"
  style={styles.deleteButton}
/>
```

### **In VisitorScreen.tsx**

Add mark exit confirmation:

```typescript
import { ConfirmDialog } from '../components/common';

const [exitDialogVisible, setExitDialogVisible] = useState(false);
const [selectedVisitor, setSelectedVisitor] = useState<VisitorWithVehicle | null>(null);

const handleMarkExitPress = (visitor: VisitorWithVehicle) => {
  setSelectedVisitor(visitor);
  setExitDialogVisible(true);
};

const handleMarkExitConfirm = async () => {
  if (selectedVisitor) {
    await markVisitorExit(selectedVisitor.visit_id);
    setExitDialogVisible(false);
    loadVisitors();
  }
};

<ConfirmDialog
  visible={exitDialogVisible}
  title="Mark Exit"
  message={`Mark exit for ${selectedVisitor?.vehicle_number}?`}
  confirmText="Mark Exit"
  cancelText="Cancel"
  onConfirm={handleMarkExitConfirm}
  onCancel={() => setExitDialogVisible(false)}
/>
```

---

## 5. **Time Formatting Utilities**

### **In VisitorScreen.tsx**

Use time utilities for visitor cards:

```typescript
import { formatEntryTime, getTimeAgo, getDuration } from '../utils/time';

// In visitor card rendering
<Text style={styles.entryTime}>
  {formatEntryTime(visitor.entry_time)}
</Text>

<Text style={styles.duration}>
  {getTimeAgo(visitor.entry_time)}
</Text>

// Or show duration
<Text style={styles.duration}>
  Duration: {getDuration(visitor.entry_time)}
</Text>
```

### **In VehicleDetailsScreen.tsx**

```typescript
import { formatDateOnly, formatTimestamp } from '../utils/time';

<VehicleInfoRow
  icon="calendar"
  label="Registered On"
  value={formatDateOnly(vehicle.created_at)}
/>

// Or full timestamp
<VehicleInfoRow
  icon="calendar"
  label="Registered On"
  value={formatTimestamp(vehicle.created_at)}
/>
```

---

## 6. **Search Utilities**

### **In DirectoryScreen.tsx**

Use search and filter utilities:

```typescript
import { searchAndFilter, debounce } from '../utils/search';

// Create debounced search function
const debouncedSearch = useRef(
  debounce((query: string, category: VehicleCategory | null, type: VehicleType | null) => {
    const results = searchAndFilter(allVehicles, query, {
      category,
      vehicleType: type,
    });
    setVehicles(results);
  }, 300)
).current;

// Use in search handler
const handleSearchChange = (query: string) => {
  setSearchQuery(query);
  debouncedSearch(query, categoryFilter, typeFilter);
};
```

---

## 7. **Export Utilities**

### **In SettingsScreen.tsx**

Implement CSV export:

```typescript
import { exportAndShare, getExportStats } from '../utils/export';
import { getAllVehicles } from '../services/database';

const handleExportAll = async () => {
  try {
    setLoading(true);
    const vehicles = await getAllVehicles();
    
    if (vehicles.length === 0) {
      Alert.alert('No Data', 'There are no vehicles to export');
      return;
    }

    const stats = getExportStats(vehicles);
    Alert.alert(
      'Export Data',
      `Export ${stats.total} vehicles?\n\nOwners: ${stats.owners}\nVisitors: ${stats.visitors}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: async () => {
            const filePath = await exportAndShare(vehicles, 'parkconnect_all');
            Alert.alert('Success', `Exported to ${filePath}`);
          },
        },
      ]
    );
  } catch (error) {
    Alert.alert('Error', 'Failed to export data');
  } finally {
    setLoading(false);
  }
};

const handleExportOwners = async () => {
  const vehicles = await getAllVehicles();
  const owners = vehicles.filter(v => v.category === 'Owner');
  await exportAndShare(owners, 'parkconnect_owners');
};

const handleExportVisitors = async () => {
  const vehicles = await getAllVehicles();
  const visitors = vehicles.filter(v => v.category === 'Visitor');
  await exportAndShare(visitors, 'parkconnect_visitors');
};
```

---

## 📋 **Integration Checklist**

- [ ] Update DirectoryScreen with EmptyState
- [ ] Update DirectoryScreen with FloatingActionButton
- [ ] Update VisitorScreen with EmptyState
- [ ] Update VisitorScreen with FloatingActionButton
- [ ] Update VehicleDetailsScreen with VehicleInfoRow
- [ ] Update VehicleDetailsScreen with ConfirmDialog
- [ ] Update VisitorScreen with ConfirmDialog
- [ ] Update VisitorScreen with time formatting
- [ ] Update DirectoryScreen with search utilities
- [ ] Update SettingsScreen with export functionality

---

## 🚀 **Testing After Integration**

1. **Build and run:**
   ```bash
   npx react-native run-android
   ```

2. **Test each screen:**
   - Directory: Empty state, search, filters, FAB
   - Visitor: Empty state, time display, FAB, confirmations
   - VehicleDetails: Info rows, call action, delete confirmation
   - Settings: Export functionality

3. **Verify:**
   - All animations work smoothly
   - Dialogs appear and dismiss correctly
   - Time formatting is accurate
   - Search is debounced (no lag)
   - Export creates valid CSV files

---

**All new components are ready to use! Follow this guide to integrate them into existing screens.**

