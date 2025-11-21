/**
 * Spacing - ParkConnect+ Design System
 * Consistent spacing scale based on 8dp grid
 */

// Base spacing unit (8dp)
const BASE_UNIT = 8;

export const spacing = {
  xs: BASE_UNIT * 0.5,    // 4dp
  sm: BASE_UNIT,          // 8dp
  md: BASE_UNIT * 2,      // 16dp
  lg: BASE_UNIT * 3,      // 24dp
  xl: BASE_UNIT * 4,      // 32dp
  xxl: BASE_UNIT * 6,     // 48dp
  xxxl: BASE_UNIT * 8,    // 64dp
} as const;

// Border Radius
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 9999,
} as const;

// Icon Sizes
export const iconSize = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  xxl: 48,
} as const;

// Button Heights
export const buttonHeight = {
  small: 32,
  medium: 40,
  large: 48,
} as const;

// Input Heights
export const inputHeight = {
  small: 36,
  medium: 48,
  large: 56,
} as const;

// Card Padding
export const cardPadding = {
  small: spacing.sm,
  medium: spacing.md,
  large: spacing.lg,
} as const;

// Screen Padding
export const screenPadding = {
  horizontal: spacing.md,
  vertical: spacing.md,
} as const;

export default {
  spacing,
  borderRadius,
  iconSize,
  buttonHeight,
  inputHeight,
  cardPadding,
  screenPadding,
};

