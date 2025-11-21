/**
 * CategorySelector Component - Select Resident or Visitor
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme';
import type { VehicleCategory } from '../../types';

interface CategorySelectorProps {
  value: VehicleCategory | null;
  onChange: (category: VehicleCategory) => void;
  label?: string;
  required?: boolean;
  error?: string;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  value,
  onChange,
  label = 'Category',
  required = false,
  error,
}) => {
  return (
    <View style={styles.wrapper}>
      {/* Label */}
      <View style={styles.labelContainer}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      </View>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {/* Resident Option */}
        <TouchableOpacity
          style={[
            styles.option,
            value === 'Owner' && styles.optionSelectedOwner,
            error && styles.optionError,
          ]}
          onPress={() => onChange('Owner')}
          activeOpacity={0.7}
        >
          <Icon
            name="home-account"
            size={theme.iconSize.xl}
            color={value === 'Owner' ? theme.colors.ownerColor : theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.optionText,
              value === 'Owner' && styles.optionTextSelectedOwner,
            ]}
          >
            Resident
          </Text>
        </TouchableOpacity>

        {/* Visitor Option */}
        <TouchableOpacity
          style={[
            styles.option,
            value === 'Visitor' && styles.optionSelectedVisitor,
            error && styles.optionError,
          ]}
          onPress={() => onChange('Visitor')}
          activeOpacity={0.7}
        >
          <Icon
            name="account-clock"
            size={theme.iconSize.xl}
            color={value === 'Visitor' ? theme.colors.visitorColor : theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.optionText,
              value === 'Visitor' && styles.optionTextSelectedVisitor,
            ]}
          >
            Visitor
          </Text>
        </TouchableOpacity>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Icon
            name="alert-circle"
            size={theme.iconSize.sm}
            color={theme.colors.error}
            style={styles.errorIcon}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: theme.spacing.md,
  },
  labelContainer: {
    marginBottom: theme.spacing.sm,
  },
  label: {
    ...theme.textStyles.label,
    color: theme.colors.textPrimary,
  },
  required: {
    color: theme.colors.error,
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
  },
  optionSelectedOwner: {
    borderColor: theme.colors.ownerColor,
    backgroundColor: theme.colors.primaryLight,
  },
  optionSelectedVisitor: {
    borderColor: theme.colors.visitorColor,
    backgroundColor: theme.colors.accentLight,
  },
  optionError: {
    borderColor: theme.colors.error,
  },
  optionText: {
    ...theme.textStyles.body2,
    marginTop: theme.spacing.sm,
    color: theme.colors.textSecondary,
  },
  optionTextSelectedOwner: {
    ...theme.textStyles.subtitle1,
    color: theme.colors.ownerColor,
  },
  optionTextSelectedVisitor: {
    ...theme.textStyles.subtitle1,
    color: theme.colors.visitorColor,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  errorIcon: {
    marginRight: theme.spacing.xs,
  },
  errorText: {
    ...theme.textStyles.caption,
    color: theme.colors.error,
  },
});

export default CategorySelector;

