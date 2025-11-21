/**
 * Theme - ParkConnect+ Design System
 * Central export for all theme tokens
 */

import colors from './colors';
import { fontFamily, fontSize, fontWeight, lineHeight, textStyles } from './typography';
import { spacing, borderRadius, iconSize, buttonHeight, inputHeight, cardPadding, screenPadding } from './spacing';
import shadows from './shadows';

export const theme = {
  colors,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  textStyles,
  spacing,
  borderRadius,
  iconSize,
  buttonHeight,
  inputHeight,
  cardPadding,
  screenPadding,
  shadows,
} as const;

export type Theme = typeof theme;

// Export individual modules
export { colors };
export { fontFamily, fontSize, fontWeight, lineHeight, textStyles };
export { spacing, borderRadius, iconSize, buttonHeight, inputHeight, cardPadding, screenPadding };
export { shadows };

export default theme;

