# ParkConnect+ Navigation Testing Guide

## 📋 **Complete Navigation Testing Checklist**

---

## **TASK 4.2.1: Basic Navigation Flow Testing**

### **Build and Run the App**

```bash
# Step 1: Clean build
cd android && ./gradlew clean && cd ..

# Step 2: Start Metro bundler (in one terminal)
npx react-native start

# Step 3: Run on USB device (in another terminal)
npx react-native run-android

# Alternative: Run with specific device
adb devices  # List devices
npx react-native run-android --deviceId=DEVICE_ID
```

### **Basic Navigation Path Test**

**Test 1: App Launch Flow**
- [ ] App launches successfully
- [ ] SplashScreen appears with gradient background
- [ ] App logo (car icon) is visible
- [ ] App name "ParkConnect+" is displayed
- [ ] Tagline "Scan. Identify. Connect." is shown
- [ ] Loading indicator is visible
- [ ] After 2 seconds, auto-navigates to HomeScreen
- [ ] No errors in console logs

**Expected Console Logs:**
```
🚀 Initializing ParkConnect+...
✅ Database initialized successfully
```

**Test 2: HomeScreen Navigation**
- [ ] HomeScreen displays correctly
- [ ] Header shows "ParkConnect+"
- [ ] Statistics cards are visible (Total, Active Visitors, Owners, Visitors)
- [ ] All 5 quick action buttons are visible:
  - Scan License Plate
  - Vehicle Directory
  - Visitor Management
  - Add New Vehicle
  - Settings

**Test 3: Navigate to Each Screen from Home**

**3a. Scan Vehicle Flow:**
- [ ] Tap "Scan License Plate" button
- [ ] ScanScreen opens (full screen, no header)
- [ ] Camera placeholder is visible
- [ ] Scan frame overlay with corners is visible
- [ ] "Capture (Mock)" button is visible
- [ ] Tap "Capture (Mock)" button
- [ ] Navigates to RecordNotFoundScreen
- [ ] Scanned number "MH12AB1234" is displayed
- [ ] Tap back button → returns to ScanScreen
- [ ] Tap close button (X) → returns to HomeScreen

**3b. Vehicle Directory Flow:**
- [ ] Tap "Vehicle Directory" button
- [ ] DirectoryScreen opens with header "Vehicle Directory"
- [ ] Search bar is visible
- [ ] Filter chips are visible (Owners, Visitors, 2W, 4W)
- [ ] Empty state message appears (if no vehicles)
- [ ] FAB (+ button) is visible at bottom-right
- [ ] Tap back button → returns to HomeScreen

**3c. Visitor Management Flow:**
- [ ] Tap "Visitor Management" button
- [ ] VisitorScreen opens with header "Visitor Management"
- [ ] Empty state message appears (if no visitors)
- [ ] Tap back button → returns to HomeScreen

**3d. Add New Vehicle Flow:**
- [ ] Tap "Add New Vehicle" button
- [ ] AddVehicleScreen opens with header "Add Vehicle"
- [ ] All form fields are visible
- [ ] Tap back button → returns to HomeScreen

**3e. Settings Flow:**
- [ ] Tap "Settings" button
- [ ] SettingsScreen opens with header "Settings"
- [ ] All setting sections are visible
- [ ] Tap back button → returns to HomeScreen

---

## **TASK 4.2.2: Screen Transition Testing**

### **What to Observe During Transitions**

**Visual Checks:**
- [ ] Screens slide from right to left smoothly
- [ ] No flickering or white flashes
- [ ] Headers transition smoothly
- [ ] No layout shifts during transition
- [ ] Animations complete in ~250-300ms

**Performance Checks:**
- [ ] Open React Native Performance Monitor:
  ```bash
  # Shake device or run:
  adb shell input keyevent 82
  # Select "Show Perf Monitor"
  ```
- [ ] Frame rate should stay at 60 FPS during transitions
- [ ] JS frame rate should stay above 55 FPS
- [ ] UI frame rate should stay at 60 FPS

**Good Transition Checklist:**
- [ ] Smooth slide animation (no stuttering)
- [ ] Consistent timing across all screens
- [ ] No dropped frames
- [ ] Headers don't flicker
- [ ] StatusBar color transitions smoothly
- [ ] Back button responds immediately

**Common Issues to Watch For:**
- ❌ White flash between screens
- ❌ Jerky animations
- ❌ Delayed screen appearance
- ❌ Header appearing before content
- ❌ Frame rate drops below 50 FPS

---

## **TASK 4.2.3: Navigation with Data Passing**

### **Test Scenarios**

**Scenario 1: Directory → VehicleDetails**
```typescript
// From DirectoryScreen, tap a vehicle card
navigation.navigate('VehicleDetails', { vehicle: vehicleObject });
```
- [ ] VehicleDetails screen opens
- [ ] Vehicle number is displayed correctly
- [ ] Owner name matches
- [ ] Phone number matches
- [ ] All vehicle data is correct
- [ ] Category badge shows correct color

**Scenario 2: VehicleDetails → AddVehicle (Edit)**
```typescript
// From VehicleDetailsScreen, tap Edit button
navigation.navigate('AddVehicle', { vehicle, mode: 'edit' });
```
- [ ] AddVehicle screen opens
- [ ] Header shows "Edit Vehicle"
- [ ] All form fields are pre-filled
- [ ] Vehicle number is correct
- [ ] Owner name is correct
- [ ] Save button shows "Update Vehicle"

**Scenario 3: Scan → RecordNotFound**
```typescript
// From ScanScreen, after mock scan
navigation.navigate('RecordNotFound', { scannedNumber: 'MH12AB1234' });
```
- [ ] RecordNotFound screen opens
- [ ] Scanned number "MH12AB1234" is displayed
- [ ] "Add This Vehicle" button is visible

**Scenario 4: RecordNotFound → AddVehicle**
```typescript
// From RecordNotFoundScreen, tap "Add This Vehicle"
navigation.navigate('AddVehicle', { mode: 'add', scannedNumber });
```
- [ ] AddVehicle screen opens
- [ ] Header shows "Add Vehicle"
- [ ] Vehicle number field is pre-filled with scanned number
- [ ] Other fields are empty

**Debugging Params:**
```typescript
// In destination screen, add console.log
const route = useRoute<ScreenRouteProp>();
console.log('Route params:', route.params);
```

---

## **TASK 4.2.4: Header Configuration Testing**

### **Header Checklist for Each Screen**

| Screen | Header Visible | Title | Back Button | Color |
|--------|---------------|-------|-------------|-------|
| Splash | ❌ No | - | - | - |
| Home | ✅ Yes | "ParkConnect+" | ❌ No | Primary |
| Scan | ❌ No | - | - | - |
| VehicleDetails | ✅ Yes | "Vehicle Details" | ✅ Yes | Primary |
| AddVehicle | ✅ Yes | "Add/Edit Vehicle" | ✅ Yes | Primary |
| Directory | ✅ Yes | "Vehicle Directory" | ✅ Yes | Primary |
| Visitor | ✅ Yes | "Visitor Management" | ✅ Yes | Primary |
| Settings | ✅ Yes | "Settings" | ✅ Yes | Primary |
| RecordNotFound | ✅ Yes | "Vehicle Not Found" | ✅ Yes | Primary |

**Header Style Checks:**
- [ ] Background color: #2196F3 (primary blue)
- [ ] Text color: White
- [ ] Font: Bold
- [ ] Elevation/shadow visible
- [ ] Back button is white
- [ ] No back button title (iOS)

**Common Header Issues:**
- ❌ Header flickers during transition
- ❌ Wrong background color
- ❌ Text not visible (wrong color)
- ❌ Back button not working
- ❌ Header height inconsistent

---


