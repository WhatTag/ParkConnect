/**
 * Deep Linking Configuration
 * Defines URL structure for deep linking into the app
 */

import { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './types';

/**
 * Deep linking configuration
 * Allows opening specific screens via URLs
 */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['parkconnect://', 'https://parkconnect.app'],
  config: {
    screens: {
      // Splash screen (not accessible via deep link)
      Splash: 'splash',
      
      // Home screen
      Home: 'home',
      
      // Scan screen
      Scan: 'scan',
      
      // Vehicle details with optional ID parameter
      VehicleDetails: {
        path: 'vehicle/:vehicleId?',
        parse: {
          vehicleId: (vehicleId: string) => Number(vehicleId),
        },
      },
      
      // Add/Edit vehicle screen
      AddVehicle: {
        path: 'vehicle/add',
      },
      
      // Directory screen
      Directory: 'directory',
      
      // Visitor management screen
      Visitor: 'visitors',
      
      // Settings screen
      Settings: 'settings',
      
      // Record not found screen
      RecordNotFound: {
        path: 'not-found/:scannedNumber',
      },
    },
  },
};

/**
 * Usage in App.tsx:
 * 
 * import { linking } from './navigation/linking';
 * 
 * <NavigationContainer linking={linking}>
 *   <AppNavigator />
 * </NavigationContainer>
 */

/**
 * Testing Deep Links via ADB:
 * 
 * 1. Open Home screen:
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://home" com.parkconnectplus
 * 
 * 2. Open Scan screen:
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://scan" com.parkconnectplus
 * 
 * 3. Open Vehicle Details (with ID):
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://vehicle/123" com.parkconnectplus
 * 
 * 4. Open Directory:
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://directory" com.parkconnectplus
 * 
 * 5. Open Visitors:
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://visitors" com.parkconnectplus
 * 
 * 6. Open Settings:
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://settings" com.parkconnectplus
 * 
 * 7. Open Not Found (with scanned number):
 *    adb shell am start -W -a android.intent.action.VIEW -d "parkconnect://not-found/MH12AB1234" com.parkconnectplus
 */

/**
 * Android Manifest Configuration Required:
 * 
 * Add to android/app/src/main/AndroidManifest.xml inside <activity>:
 * 
 * <intent-filter>
 *   <action android:name="android.intent.action.VIEW" />
 *   <category android:name="android.intent.category.DEFAULT" />
 *   <category android:name="android.intent.category.BROWSABLE" />
 *   <data android:scheme="parkconnect" />
 * </intent-filter>
 */

export default linking;

