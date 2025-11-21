/**
 * Layout Utilities - Responsive design helpers
 * Screen dimensions and responsive scaling
 */

import { Dimensions, PixelRatio, Platform } from 'react-native';

// Get screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (design reference)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/**
 * Scale size based on screen width
 */
export const scaleWidth = (size: number): number => {
  return (SCREEN_WIDTH / BASE_WIDTH) * size;
};

/**
 * Scale size based on screen height
 */
export const scaleHeight = (size: number): number => {
  return (SCREEN_HEIGHT / BASE_HEIGHT) * size;
};

/**
 * Scale font size with pixel ratio
 */
export const scaleFontSize = (size: number): number => {
  const newSize = scaleWidth(size);
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }
  return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
};

/**
 * Moderate scale - less aggressive scaling
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  return size + (scaleWidth(size) - size) * factor;
};

/**
 * Get screen dimensions
 */
export const getScreenDimensions = () => ({
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
});

/**
 * Check if device is small (width < 375)
 */
export const isSmallDevice = (): boolean => {
  return SCREEN_WIDTH < 375;
};

/**
 * Check if device is large (width >= 768)
 */
export const isLargeDevice = (): boolean => {
  return SCREEN_WIDTH >= 768;
};

/**
 * Check if device is in landscape mode
 */
export const isLandscape = (): boolean => {
  return SCREEN_WIDTH > SCREEN_HEIGHT;
};

/**
 * Get safe padding for notched devices
 */
export const getSafePadding = () => {
  if (Platform.OS === 'ios') {
    // iPhone X and newer
    if (SCREEN_HEIGHT >= 812) {
      return {
        top: 44,
        bottom: 34,
      };
    }
  }
  return {
    top: 20,
    bottom: 0,
  };
};

/**
 * Responsive value based on screen width
 */
export const responsiveValue = <T,>(small: T, medium: T, large: T): T => {
  if (SCREEN_WIDTH < 375) {
    return small;
  } else if (SCREEN_WIDTH < 768) {
    return medium;
  }
  return large;
};

export default {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  scaleWidth,
  scaleHeight,
  scaleFontSize,
  moderateScale,
  getScreenDimensions,
  isSmallDevice,
  isLargeDevice,
  isLandscape,
  getSafePadding,
  responsiveValue,
};

