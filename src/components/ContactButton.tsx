/**
 * ContactButton Component - Reusable button for contacting people
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { makePhoneCall, formatPhoneNumber } from '../utils/contactUtils';

interface ContactButtonProps {
  name: string;
  phone: string;
  label?: string;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'outlined';
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
  showPhone?: boolean;
}

export const ContactButton: React.FC<ContactButtonProps> = ({
  name,
  phone,
  label,
  icon = 'phone',
  variant = 'primary',
  size = 'medium',
  style,
  showPhone = true,
}) => {
  const handlePress = () => {
    makePhoneCall(phone, name);
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          container: styles.primaryContainer,
          text: styles.primaryText,
          iconColor: theme.colors.surface,
        };
      case 'secondary':
        return {
          container: styles.secondaryContainer,
          text: styles.secondaryText,
          iconColor: theme.colors.surface,
        };
      case 'outlined':
        return {
          container: styles.outlinedContainer,
          text: styles.outlinedText,
          iconColor: theme.colors.primary,
        };
      default:
        return {
          container: styles.primaryContainer,
          text: styles.primaryText,
          iconColor: theme.colors.surface,
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: styles.smallContainer,
          text: styles.smallText,
          iconSize: 16,
        };
      case 'large':
        return {
          container: styles.largeContainer,
          text: styles.largeText,
          iconSize: 24,
        };
      default:
        return {
          container: styles.mediumContainer,
          text: styles.mediumText,
          iconSize: 20,
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        variantStyles.container,
        sizeStyles.container,
        style,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Icon name={icon} size={sizeStyles.iconSize} color={variantStyles.iconColor} />
      <View style={styles.textContainer}>
        {label && <Text style={[styles.label, variantStyles.text]}>{label}</Text>}
        <Text style={[styles.name, variantStyles.text]} numberOfLines={1}>
          {name}
        </Text>
        {showPhone && (
          <Text style={[styles.phone, variantStyles.text]} numberOfLines={1}>
            {formatPhoneNumber(phone)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  textContainer: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  label: {
    ...theme.textStyles.caption,
    marginBottom: 2,
  },
  name: {
    ...theme.textStyles.subtitle2,
    fontWeight: '600',
  },
  phone: {
    ...theme.textStyles.caption,
    marginTop: 2,
  },
  // Variant styles
  primaryContainer: {
    backgroundColor: theme.colors.primary,
  },
  primaryText: {
    color: theme.colors.surface,
  },
  secondaryContainer: {
    backgroundColor: theme.colors.secondary,
  },
  secondaryText: {
    color: theme.colors.surface,
  },
  outlinedContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  outlinedText: {
    color: theme.colors.primary,
  },
  // Size styles
  smallContainer: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  smallText: {
    fontSize: 12,
  },
  mediumContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  mediumText: {
    fontSize: 14,
  },
  largeContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  largeText: {
    fontSize: 16,
  },
});

