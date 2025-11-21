# ParkConnect+ Advanced Navigation Testing

## **TASK 4.2.5: Deep Linking Testing**

### **Test Deep Links via ADB**

**Prerequisites:**
```bash
# Ensure app is installed
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# Check app package name
adb shell pm list packages | grep parkconnect
```

**Test Commands:**

**1. Open Home Screen:**
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "parkconnect://home" com.parkconnectplus
```
- [ ] App opens to HomeScreen
- [ ] No errors in logs

**2. Open Scan Screen:**
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "parkconnect://scan" com.parkconnectplus
```
- [ ] App opens to ScanScreen
- [ ] Camera placeholder visible

**3. Open Vehicle Details (with ID):**
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "parkconnect://vehicle/123" com.parkconnectplus
```
- [ ] App opens to VehicleDetailsScreen
- [ ] Attempts to load vehicle with ID 123

**4. Open Directory:**
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "parkconnect://directory" com.parkconnectplus
```
- [ ] App opens to DirectoryScreen

**5. Open Visitors:**
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "parkconnect://visitors" com.parkconnectplus
```
- [ ] App opens to VisitorScreen

**6. Open Settings:**
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "parkconnect://settings" com.parkconnectplus
```
- [ ] App opens to SettingsScreen

**Debugging Deep Links:**
```bash
# Check logcat for deep link logs
adb logcat | grep -i "deep\|link\|intent"

# Check if intent filter is registered
adb shell dumpsys package com.parkconnectplus | grep -A 5 "intent-filter"
```

---

## **TASK 4.2.6: TypeScript Navigation Error Fixes**

### **Common TypeScript Errors and Solutions**

**Error 1: Property 'navigation' does not exist**
```typescript
// ❌ Wrong - Missing type
const navigation = useNavigation();

// ✅ Correct - With proper type
import { useNavigation } from '@react-navigation/native';
import type { HomeScreenNavigationProp } from '../navigation/types';

const navigation = useNavigation<HomeScreenNavigationProp>();
```

**Error 2: Type 'undefined' is not assignable to type 'object'**
```typescript
// ❌ Wrong - Params might be undefined
const { vehicleId } = route.params;

// ✅ Correct - Handle undefined
const vehicleId = route.params?.vehicleId;
// Or with default
const { vehicleId } = route.params || {};
```

**Error 3: Route params type errors**
```typescript
// ❌ Wrong - Missing route type
const route = useRoute();

// ✅ Correct - With proper type
import { useRoute } from '@react-navigation/native';
import type { VehicleDetailsScreenRouteProp } from '../navigation/types';

const route = useRoute<VehicleDetailsScreenRouteProp>();
```

**Error 4: Navigation prop type errors**
```typescript
// ❌ Wrong - Generic navigation type
type Props = {
  navigation: any;
};

// ✅ Correct - Specific navigation type
import type { VehicleDetailsScreenProps } from '../navigation/types';

type Props = VehicleDetailsScreenProps;
// Or
const MyScreen: React.FC<VehicleDetailsScreenProps> = ({ navigation, route }) => {
  // ...
};
```

**Error 5: Navigate with wrong params**
```typescript
// ❌ Wrong - TypeScript will catch this
navigation.navigate('VehicleDetails', { wrongParam: 123 });

// ✅ Correct - Matches RootStackParamList
navigation.navigate('VehicleDetails', { vehicleId: 123 });
// Or
navigation.navigate('VehicleDetails', { vehicle: vehicleObject });
```

---

## **TASK 4.2.7: Back Button Behavior Testing**

### **Android Back Button Tests**

**Test 1: Back on HomeScreen**
- [ ] Navigate to HomeScreen
- [ ] Press Android back button
- [ ] App should show exit confirmation dialog
- [ ] Tap "Cancel" → stays on HomeScreen
- [ ] Press back again → tap "Exit" → app closes

**Test 2: Back on Other Screens**
- [ ] Navigate: Home → Directory
- [ ] Press back → returns to Home
- [ ] Navigate: Home → Scan → RecordNotFound
- [ ] Press back → returns to Scan
- [ ] Press back → returns to Home

**Test 3: Deep Navigation Stack**
- [ ] Navigate: Home → Directory → VehicleDetails → AddVehicle
- [ ] Press back → returns to VehicleDetails
- [ ] Press back → returns to Directory
- [ ] Press back → returns to Home

**Test 4: Rapid Back Presses**
- [ ] Navigate 3-4 screens deep
- [ ] Rapidly press back button 5 times
- [ ] App should not crash
- [ ] Should return to Home smoothly

**Implementing Exit Confirmation:**
```typescript
// Add to HomeScreen.tsx
import { BackHandler, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

export const HomeScreen: React.FC = () => {
  // ... other code

  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        Alert.alert('Exit App', 'Are you sure you want to exit?', [
          { text: 'Cancel', style: 'cancel', onPress: () => null },
          { text: 'Exit', onPress: () => BackHandler.exitApp() },
        ]);
        return true; // Prevent default back behavior
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );

      return () => backHandler.remove();
    }, [])
  );

  // ... rest of component
};
```

---

## **TASK 4.2.8: Navigation Performance Testing**

### **Performance Metrics**

**Enable Performance Monitor:**
```bash
# Method 1: Shake device, select "Show Perf Monitor"

# Method 2: Via ADB
adb shell input keyevent 82  # Open dev menu
# Then select "Show Perf Monitor"
```

**Metrics to Monitor:**

**1. Screen Transition Speed**
- [ ] Transition completes in < 300ms
- [ ] No visible lag
- [ ] Smooth animation throughout

**2. Frame Rate**
- [ ] UI thread: 60 FPS (green)
- [ ] JS thread: > 55 FPS (green/yellow)
- [ ] During navigation: stays above 50 FPS

**3. Memory Usage**
```bash
# Check memory usage
adb shell dumpsys meminfo com.parkconnectplus

# Monitor memory over time
adb shell top -m 10 | grep parkconnect
```
- [ ] Memory usage stable (not increasing)
- [ ] No memory leaks after 10+ navigations
- [ ] App uses < 200MB RAM

**4. Navigation Stress Test**
- [ ] Navigate back and forth 20 times
- [ ] App remains responsive
- [ ] No slowdown
- [ ] No crashes
- [ ] Memory usage stable

**Acceptable Performance:**
- ✅ Screen transition: < 300ms
- ✅ Frame rate: 55-60 FPS
- ✅ Memory: < 200MB
- ✅ No lag after 20+ navigations

---

## **✅ Phase 4 Completion Checklist**

### **Code Completeness:**
- [x] Navigation types defined (`types.ts`)
- [x] AppNavigator configured with all 9 screens
- [x] All 9 screens created and functional
- [x] Navigation theme configured
- [x] Deep linking configured
- [x] App.tsx integrated with navigation

### **Functionality:**
- [ ] All screens accessible from Home
- [ ] Back navigation works correctly
- [ ] Parameters pass between screens
- [ ] Headers styled correctly
- [ ] Transitions smooth (60 FPS)
- [ ] No TypeScript errors
- [ ] No runtime navigation errors

### **Testing:**
- [ ] App builds successfully
- [ ] App runs on Android device
- [ ] All navigation paths tested
- [ ] Back button behavior correct
- [ ] Deep links work (optional)
- [ ] Performance acceptable
- [ ] No memory leaks

---

## **Final Verification Commands**

```bash
# 1. Clean build
cd android && ./gradlew clean && cd ..

# 2. Build and run
npx react-native run-android

# 3. Check for errors
adb logcat | grep -E "ERROR|FATAL|ReactNative"

# 4. Monitor performance
adb shell dumpsys gfxinfo com.parkconnectplus

# 5. Check memory
adb shell dumpsys meminfo com.parkconnectplus
```

---

**Phase 4 is complete when all checklists pass!**

