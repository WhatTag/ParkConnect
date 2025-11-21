/**
 * Color Palette - ParkConnect+ Design System
 * Material Design inspired color scheme
 */

export const colors = {
  // Primary Colors
  primary: '#2196F3',
  primaryDark: '#1976D2',
  primaryLight: '#BBDEFB',

  // Gradient Colors (for header)
  primaryGradientStart: '#4A90E2',
  primaryGradientEnd: '#2E5FCC',

  // Secondary Colors
  secondary: '#4CAF50',
  secondaryDark: '#388E3C',
  secondaryLight: '#C8E6C9',

  // Accent Colors
  accent: '#FF9800',
  accentDark: '#F57C00',
  accentLight: '#FFE0B2',

  // Status Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',

  // Neutral Colors
  white: '#FFFFFF',
  black: '#000000',

  // Gray Scale
  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',

  // Background Colors
  background: '#F5F7FA',  // Updated: Lighter, cleaner background
  backgroundDark: '#EEEEEE',
  surface: '#FFFFFF',
  surfaceDark: '#F5F5F5',
  
  // Text Colors
  textPrimary: '#212121',
  textSecondary: '#757575',
  textDisabled: '#BDBDBD',
  textHint: '#9E9E9E',
  textOnPrimary: '#FFFFFF',
  textOnSecondary: '#FFFFFF',
  textOnAccent: '#000000',
  
  // Border Colors
  border: '#E0E0E0',
  borderDark: '#BDBDBD',
  divider: '#E0E0E0',
  
  // Category Colors
  ownerColor: '#2196F3',
  visitorColor: '#FF9800',
  staffColor: '#9C27B0',

  // Vehicle Type Colors
  twoWheelerColor: '#4CAF50',
  fourWheelerColor: '#9C27B0',

  // Quick Action Background Colors (Pastel)
  scanActionBg: '#E3F2FD',      // Light Blue
  directoryActionBg: '#E8F5E9',  // Light Green
  visitorsActionBg: '#FFF9C4',   // Light Yellow

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  overlayDark: 'rgba(0, 0, 0, 0.7)',

  // Shadows
  shadowColor: '#000000',
} as const;

export type ColorKey = keyof typeof colors;

export default colors;

