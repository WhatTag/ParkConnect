/**
 * Navigation Theme Configuration
 * Configures React Navigation theme to match app theme
 */

import { DefaultTheme } from '@react-navigation/native';
import { theme } from '../theme';

/**
 * Custom navigation theme based on app theme colors
 * This ensures navigation UI elements match our design system
 */
export const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    // Primary color for active elements
    primary: theme.colors.primary,
    
    // Background color for screens
    background: theme.colors.background,
    
    // Card background color (for stack screens)
    card: theme.colors.surface,
    
    // Text color
    text: theme.colors.textPrimary,
    
    // Border color for separators
    border: theme.colors.border,
    
    // Notification badge color
    notification: theme.colors.error,
  },
  // Dark mode support (can be toggled later)
  dark: false,
};

/**
 * Usage in App.tsx or AppNavigator.tsx:
 * 
 * import { navigationTheme } from './navigation/navigationTheme';
 * 
 * <NavigationContainer theme={navigationTheme}>
 *   <AppNavigator />
 * </NavigationContainer>
 */

export default navigationTheme;

