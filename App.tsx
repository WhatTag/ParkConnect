/**
 * ParkConnect+ - Vehicle Management System
 * Main App Entry Point
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation';
import { navigationTheme } from './src/navigation/navigationTheme';
import { linking } from './src/navigation/linking';
import { theme } from './src/theme';
import { getDatabase } from './src/services/database';
import { ModeProvider } from './src/context/ModeContext';
import { initializeMasterDataIfNeeded } from './src/utils/initializeMasterData';

function App() {
  useEffect(() => {
    // Initialize database on app start
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      console.log('🚀 Initializing ParkConnect+...');

      // Initialize database
      await getDatabase();
      console.log('✅ Database initialized successfully');

      // Initialize master data (buildings, floors, units)
      await initializeMasterDataIfNeeded();
      console.log('✅ Master data check completed');
    } catch (error) {
      console.error('❌ Error initializing app:', error);
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ModeProvider>
          <NavigationContainer theme={navigationTheme} linking={linking}>
            <StatusBar
              barStyle="light-content"
              backgroundColor={theme.colors.primary}
            />
            <AppNavigator />
          </NavigationContainer>
        </ModeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
