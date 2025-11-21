# 🚀 ParkConnect+ Quick Test Guide

## **Build and Run**

```bash
# Step 1: Clean build
cd android && ./gradlew clean && cd ..

# Step 2: Run on device
npx react-native run-android

# Alternative: Start metro separately
npx react-native start
# Then in another terminal:
npx react-native run-android
```

---

## **Quick Navigation Test (5 minutes)**

### **1. App Launch** ✅
- [ ] App opens to SplashScreen
- [ ] Shows "ParkConnect+" logo
- [ ] Auto-navigates to Home after 2 seconds

### **2. HomeScreen** ✅
- [ ] Shows statistics (all zeros initially)
- [ ] Shows 5 quick action buttons
- [ ] Press back button → Exit confirmation dialog appears

### **3. Test Each Navigation** ✅

**Scan Vehicle:**
- [ ] Tap "Scan License Plate"
- [ ] ScanScreen opens (full screen, no header)
- [ ] Tap "Capture (Mock)"
- [ ] RecordNotFoundScreen opens
- [ ] Shows "MH12AB1234"
- [ ] Tap "Add This Vehicle"
- [ ] AddVehicleScreen opens with number pre-filled

**Vehicle Directory:**
- [ ] From Home, tap "Vehicle Directory"
- [ ] DirectoryScreen opens
- [ ] Shows empty state message
- [ ] Tap FAB (+) button
- [ ] AddVehicleScreen opens

**Visitor Management:**
- [ ] From Home, tap "Visitor Management"
- [ ] VisitorScreen opens
- [ ] Shows empty state message

**Add New Vehicle:**
- [ ] From Home, tap "Add New Vehicle"
- [ ] AddVehicleScreen opens
- [ ] All form fields visible
- [ ] Try to save without filling → Validation errors appear

**Settings:**
- [ ] From Home, tap "Settings"
- [ ] SettingsScreen opens
- [ ] All sections visible

### **4. Back Navigation** ✅
- [ ] From any screen, press back button
- [ ] Returns to previous screen
- [ ] On Home, press back → Exit confirmation

---

## **Add a Test Vehicle (2 minutes)**

1. From Home, tap "Add New Vehicle"
2. Fill in the form:
   - Vehicle Number: `MH12AB1234`
   - Owner Name: `John Doe`
   - Phone: `9876543210`
   - Apartment: `A-101`
   - Vehicle Type: Tap `4W`
   - Category: Tap `Owner`
   - Notes: `Test vehicle`
3. Tap "Save Vehicle"
4. Should navigate back to Home
5. Statistics should update (Total: 1, Owners: 1, 4W: 1)

---

## **Test Directory with Data (1 minute)**

1. From Home, tap "Vehicle Directory"
2. Should see the vehicle you just added
3. Tap the vehicle card
4. VehicleDetailsScreen opens
5. All details displayed correctly
6. Tap "Edit" button
7. AddVehicleScreen opens in edit mode
8. Header shows "Edit Vehicle"
9. All fields pre-filled

---

## **Test Visitor Flow (2 minutes)**

1. Add a visitor vehicle:
   - From Home → "Add New Vehicle"
   - Fill form with category = `Visitor`
   - Save
2. From Home → "Visitor Management"
3. Should see the visitor in the list
4. Entry time displayed
5. Duration badge shows time
6. Tap "Mark Exit"
7. Visitor removed from active list

---

## **Performance Check**

### **Enable Performance Monitor:**
```bash
# Shake device or:
adb shell input keyevent 82
# Select "Show Perf Monitor"
```

### **Check:**
- [ ] UI thread: 60 FPS (green)
- [ ] JS thread: > 55 FPS (green/yellow)
- [ ] Smooth transitions
- [ ] No lag

---

## **Common Issues**

### **Metro Connection Failed**
```bash
adb reverse tcp:8081 tcp:8081
npx react-native start --reset-cache
```

### **Build Failed**
```bash
cd android && ./gradlew clean && cd ..
npx react-native run-android
```

### **App Crashes on Launch**
```bash
# Check logs
adb logcat | grep -E "ERROR|FATAL|ReactNative"
```

### **Database Errors**
```bash
# Clear app data
adb shell pm clear com.parkconnectplus
# Reinstall
npx react-native run-android
```

---

## **✅ Success Criteria**

Phase 4 is working correctly if:
- [x] App launches without errors
- [x] All 9 screens are accessible
- [x] Navigation works smoothly
- [x] Back button works correctly
- [x] Can add/edit/delete vehicles
- [x] Statistics update correctly
- [x] No crashes or errors
- [x] Performance is smooth (55-60 FPS)

---

## **Next Steps**

If all tests pass:
1. ✅ **Phase 4 is complete!**
2. 🎯 **Ready for Phase 6** (OCR Integration)

If issues found:
1. Check `Docs/navigation-testing-guide.md` for detailed testing
2. Check `Docs/navigation-testing-advanced.md` for troubleshooting
3. Review error logs: `adb logcat`

---

**Total Test Time: ~10 minutes**

