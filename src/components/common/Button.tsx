/**
 * Button Component - Reusable button with variants
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme';
import type { ButtonProps } from '../../types';

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.lg,
    };

    // Size
    if (size === 'small') {
      baseStyle.height = theme.buttonHeight.small;
      baseStyle.paddingHorizontal = theme.spacing.md;
    } else if (size === 'large') {
      baseStyle.height = theme.buttonHeight.large;
      baseStyle.paddingHorizontal = theme.spacing.xl;
    } else {
      baseStyle.height = theme.buttonHeight.medium;
    }

    // Variant
    if (variant === 'primary') {
      baseStyle.backgroundColor = theme.colors.primary;
    } else if (variant === 'secondary') {
      baseStyle.backgroundColor = theme.colors.secondary;
    } else if (variant === 'outlined') {
      baseStyle.backgroundColor = 'transparent';
      baseStyle.borderWidth = 1;
      baseStyle.borderColor = theme.colors.primary;
    } else if (variant === 'text') {
      baseStyle.backgroundColor = 'transparent';
    }

    // Disabled
    if (disabled) {
      baseStyle.opacity = 0.5;
    }

    // Full width
    if (fullWidth) {
      baseStyle.width = '100%';
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      ...theme.textStyles.button,
      textTransform: 'none',
    };

    // Size
    if (size === 'small') {
      baseStyle.fontSize = theme.fontSize.sm;
    } else if (size === 'large') {
      baseStyle.fontSize = theme.fontSize.lg;
    } else {
      baseStyle.fontSize = theme.fontSize.md;
    }

    // Variant
    if (variant === 'outlined' || variant === 'text') {
      baseStyle.color = theme.colors.primary;
    } else if (variant === 'secondary') {
      baseStyle.color = theme.colors.textOnSecondary;
    } else {
      baseStyle.color = theme.colors.textOnPrimary;
    }

    return baseStyle;
  };

  const getIconSize = (): number => {
    if (size === 'small') return theme.iconSize.sm;
    if (size === 'large') return theme.iconSize.lg;
    return theme.iconSize.md;
  };

  const getIconColor = (): string => {
    if (variant === 'outlined' || variant === 'text') {
      return theme.colors.primary;
    }
    return theme.colors.textOnPrimary;
  };

  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outlined' || variant === 'text' ? theme.colors.primary : theme.colors.white}
        />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && (
            <Icon
              name={icon}
              size={getIconSize()}
              color={getIconColor()}
              style={styles.iconLeft}
            />
          )}
          <Text style={getTextStyle()}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <Icon
              name={icon}
              size={getIconSize()}
              color={getIconColor()}
              style={styles.iconRight}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    ...theme.shadows.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: theme.spacing.sm,
  },
  iconRight: {
    marginLeft: theme.spacing.sm,
  },
});

export default Button;

