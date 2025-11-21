# ParkConnect+ Testing Guide
## USB Android Device Testing

---

## 📱 **Pre-Testing Setup**

### 1. Connect Android Device
```bash
# Check device connection
adb devices

# Should show:
# List of devices attached
# XXXXXXXXXX    device
```

### 2. Start Metro Bundler
```bash
cd /Users/ravitadakamalla/ParkConnect
npx react-native start --reset-cache
```

### 3. Build and Install App
```bash
# In a new terminal
cd /Users/ravitadakamalla/ParkConnect
npx react-native run-android
```

---

## ✅ **Phase 6 Features to Test**

### **1. Mode Management System**

#### Test 1.1: Mode Switching
- [ ] Open app, verify default mode is "Resident"
- [ ] Tap mode badge on HomeScreen
- [ ] Verify ModeSelectorDialog opens
- [ ] Select "Security" mode
- [ ] Verify mode switches without PIN
- [ ] Select "Admin" mode
- [ ] Enter PIN: `0000`
- [ ] Verify mode switches to Admin
- [ ] Try wrong PIN, verify error message

#### Test 1.2: Feature Access Control
- [ ] Switch to Resident mode
- [ ] Verify only these actions visible:
  - Scan License Plate
  - Vehicle Directory
  - Add New Vehicle
- [ ] Switch to Security mode
- [ ] Verify additional actions visible:
  - Visitor Management
- [ ] Switch to Admin mode
- [ ] Verify all actions visible including Settings

#### Test 1.3: Mode Persistence
- [ ] Switch to Security mode
- [ ] Close app completely
- [ ] Reopen app
- [ ] Verify mode is still Security

---

### **2. Visitor Alert System**

#### Test 2.1: Overstay Alerts
- [ ] Add a visitor vehicle
- [ ] Manually update entry_time in database to 10 hours ago:
  ```sql
  UPDATE VISIT_LOG 
  SET entry_time = datetime('now', '-10 hours') 
  WHERE id = [visit_id];
  ```
- [ ] Refresh HomeScreen
- [ ] Verify alert badge shows count
- [ ] Tap alert badge
- [ ] Verify overstay alert appears

#### Test 2.2: Frequent Visitor Alerts
- [ ] Add a visitor
- [ ] Add 12 visit log entries for same visitor in last 30 days
- [ ] Refresh alerts
- [ ] Verify frequent visitor alert appears

#### Test 2.3: Late Night Alerts
- [ ] Add visitor with entry time after 10 PM
- [ ] Verify late night alert appears
- [ ] Filter by "Late Night"
- [ ] Verify only late night alerts shown

#### Test 2.4: Alert Navigation
- [ ] Tap on any alert
- [ ] Verify navigates to VehicleDetailsScreen
- [ ] Verify correct vehicle details shown

---

### **3. Phone Integration**

#### Test 3.1: Contact Options Sheet
- [ ] Navigate to any vehicle with phone number
- [ ] Tap "Contact Owner" button
- [ ] Verify ContactOptionsSheet opens
- [ ] Verify shows: Call, SMS, WhatsApp, Copy options
- [ ] Tap "Copy Number"
- [ ] Verify number copied to clipboard
- [ ] Verify toast message shown

#### Test 3.2: Phone Call
- [ ] Open ContactOptionsSheet
- [ ] Tap "Call"
- [ ] If confirmBeforeCall is true, verify confirmation dialog
- [ ] Confirm call
- [ ] Verify phone dialer opens with correct number

#### Test 3.3: SMS
- [ ] Open ContactOptionsSheet
- [ ] Tap "Send SMS"
- [ ] Verify SMS app opens
- [ ] Verify pre-filled message present

#### Test 3.4: WhatsApp
- [ ] Open ContactOptionsSheet
- [ ] If WhatsApp installed, verify option enabled
- [ ] Tap "WhatsApp"
- [ ] Verify WhatsApp opens with pre-filled message

---

### **4. App Settings**

#### Test 4.1: Settings Access
- [ ] Load all settings
- [ ] Verify default values:
  - overstayThreshold: 8 hours
  - frequentVisitorThreshold: 10 visits
  - lateNightHour: 22 (10 PM)
  - quickCallEnabled: false
  - confirmBeforeCall: true

#### Test 4.2: Settings Modification
- [ ] Change overstayThreshold to 12
- [ ] Reload settings
- [ ] Verify value persisted
- [ ] Reset settings
- [ ] Verify back to defaults

---

## 🔍 **Gap Analysis & Missing Features**

### **Completed Features ✅**
1. ✅ Mode Management System (85%)
   - Mode types and permissions
   - Mode service
   - Mode context
   - Mode selector dialog
   - Feature guard HOC
   - Mode info card
   - HomeScreen integration

2. ✅ Visitor Alert System (100%)
   - Alert types and service
   - Overstay detection
   - Frequent visitor detection
   - Late night detection
   - Alert badge component
   - Alert list component
   - Alerts screen

3. ✅ Phone Integration (100%)
   - Phone service
   - Call, SMS, WhatsApp
   - Contact options sheet
   - Number validation/formatting

4. ✅ App Settings Service (100%)
   - Centralized settings
   - Type-safe access
   - Validation
   - Persistence

---

### **Missing/Incomplete Features ❌**

#### 1. Navigation Protection
- [ ] Protect VisitorScreen (Security/Admin only)
- [ ] Protect SettingsScreen (Admin only)
- [ ] Create useProtectedScreen hook
- [ ] Redirect unauthorized access

#### 2. Settings UI
- [ ] Create SettingsScreen with all configurable options
- [ ] Security settings section
- [ ] Visitor settings section
- [ ] Phone settings section
- [ ] Export settings section
- [ ] Display settings section

#### 3. Enhanced Export
- [ ] Multiple export types (all, owners, visitors, history)
- [ ] Export options dialog
- [ ] Progress tracking
- [ ] Export history

#### 4. Security Enhancements
- [ ] PIN encryption with bcrypt
- [ ] Biometric authentication
- [ ] Failed attempt tracking
- [ ] Auto-lockout

#### 5. Visitor Analytics
- [ ] Visitor statistics component
- [ ] Charts (visits over time, by day)
- [ ] Visitor history screen
- [ ] Duration calculations

---

## 🐛 **Known Issues to Test**

### Issue 1: Mode Context Loading
**Test:** App startup with no saved mode
**Expected:** Should default to Resident mode
**Verify:** No crashes, smooth loading

### Issue 2: Alert Count Updates
**Test:** Add/remove visitors, check alert count updates
**Expected:** Real-time alert count updates
**Verify:** Badge count matches actual alerts

### Issue 3: Permission Handling
**Test:** Deny CALL_PHONE permission
**Expected:** Graceful error handling
**Verify:** User-friendly error message

---

## 📊 **Performance Testing**

### Test with Different Data Sizes
- [ ] 0 vehicles - verify empty states
- [ ] 10 vehicles - verify smooth performance
- [ ] 100 vehicles - verify list virtualization
- [ ] 1000 vehicles - verify search performance

### Memory Testing
```bash
# Monitor memory usage
adb shell dumpsys meminfo com.parkconnectplus
```

### Database Performance
- [ ] Test alert queries with 100+ visitors
- [ ] Test frequent visitor query (30 days)
- [ ] Verify query execution < 100ms

---

## 🚀 **Testing Commands**

### View Logs
```bash
# React Native logs
npx react-native log-android

# Or filtered
adb logcat | grep -i "parkconnect"
```

### Clear App Data
```bash
adb shell pm clear com.parkconnectplus
```

### Reinstall App
```bash
adb uninstall com.parkconnectplus
npx react-native run-android
```

### Database Inspection
```bash
# Pull database from device
adb pull /data/data/com.parkconnectplus/databases/parkconnect.db

# Open with SQLite browser
sqlite3 parkconnect.db
```

---

## ✅ **Test Checklist**

### Before Testing
- [ ] Device connected via USB
- [ ] USB debugging enabled
- [ ] Metro bundler running
- [ ] App installed successfully

### During Testing
- [ ] Test all mode switches
- [ ] Test all alert types
- [ ] Test phone integration
- [ ] Test settings persistence
- [ ] Test navigation flows
- [ ] Test error handling

### After Testing
- [ ] Document all bugs found
- [ ] Note performance issues
- [ ] List missing features
- [ ] Prioritize fixes

---

## 📝 **Bug Report Template**

```
**Bug Title:** [Short description]

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Screenshots/Logs:**
[Attach if available]

**Device Info:**
- Android Version:
- Device Model:
- App Version:

**Severity:** [Critical/High/Medium/Low]
```

---

**Ready to test! Connect your device and start testing.**

