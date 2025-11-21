/**
 * Splash Screen - Initial loading screen
 * Shows Potlapally Residency branding and navigates to Home after 3 seconds
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import type { SplashScreenNavigationProp } from '../navigation/types';

// Try to load the Potlapally logo, fallback to null if not found
let potlapallyLogo;
try {
  potlapallyLogo = require('../assets/images/potlapally_logo.png');
} catch (e) {
  potlapallyLogo = null;
}

export const SplashScreen: React.FC = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();

  useEffect(() => {
    // Navigate to Home after 3 seconds
    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#D4A853"
        translucent={false}
      />

      {/* Background Color */}
      <View style={styles.backgroundContainer}>
        {/* App Name and Subtitle at Top */}
        <View style={styles.headerContainer}>
          <Text style={styles.appName}>ParkConnect+</Text>
          <Text style={styles.subtitle}>Smart Parking Management</Text>
        </View>

        {/* Potlapally Residency Logo/Image or Fallback */}
        <View style={styles.logoContainer}>
          {potlapallyLogo ? (
            <Image
              source={potlapallyLogo}
              style={styles.logo}
              resizeMode="contain"
            />
          ) : (
            // Fallback: Show text-based branding matching the provided image
            <View style={styles.fallbackLogo}>
              <Text style={styles.fallbackTitle}>POTLAPALLY</Text>
              <Text style={styles.fallbackSubtitle}>Residency</Text>
            </View>
          )}
        </View>

        {/* Loading Indicator */}
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D4A853', // Golden/mustard background matching the image
  },
  backgroundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.xxxl * 2,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxxl,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1E3A5F', // Dark blue
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 18,
    color: '#1E3A5F',
    textAlign: 'center',
    fontWeight: '500',
  },
  logoContainer: {
    width: '70%',
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  // Fallback branding styles (when image is not available)
  // Matching the olive-green background with white text from the provided image
  fallbackLogo: {
    backgroundColor: '#8B9556', // Olive green matching the image
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 2,
    textAlign: 'center',
  },
  fallbackSubtitle: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 2,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: theme.spacing.xxxl * 2,
  },
  loadingText: {
    fontSize: 14,
    color: '#1E3A5F',
    opacity: 0.7,
  },
});

export default SplashScreen;

