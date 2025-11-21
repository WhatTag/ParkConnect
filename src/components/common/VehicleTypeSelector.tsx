/**
 * VehicleTypeSelector Component - Select 2W or 4W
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
import type { VehicleType } from '../../types';

interface VehicleTypeSelectorProps {
  value: VehicleType | null;
  onChange: (type: VehicleType) => void;
  label?: string;
  required?: boolean;
  error?: string;
}

export const VehicleTypeSelector: React.FC<VehicleTypeSelectorProps> = ({
  value,
  onChange,
  label = 'Vehicle Type',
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
        {/* 2W Option */}
        <TouchableOpacity
          style={[
            styles.option,
            value === '2W' && styles.optionSelected,
            error && styles.optionError,
          ]}
          onPress={() => onChange('2W')}
          activeOpacity={0.7}
        >
          <Icon
            name="motorbike"
            size={theme.iconSize.xl}
            color={value === '2W' ? theme.colors.primary : theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.optionText,
              value === '2W' && styles.optionTextSelected,
            ]}
          >
            2 Wheeler
          </Text>
        </TouchableOpacity>

        {/* 4W Option */}
        <TouchableOpacity
          style={[
            styles.option,
            value === '4W' && styles.optionSelected,
            error && styles.optionError,
          ]}
          onPress={() => onChange('4W')}
          activeOpacity={0.7}
        >
          <Icon
            name="car"
            size={theme.iconSize.xl}
            color={value === '4W' ? theme.colors.primary : theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.optionText,
              value === '4W' && styles.optionTextSelected,
            ]}
          >
            4 Wheeler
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
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  optionError: {
    borderColor: theme.colors.error,
  },
  optionText: {
    ...theme.textStyles.body2,
    marginTop: theme.spacing.sm,
    color: theme.colors.textSecondary,
  },
  optionTextSelected: {
    ...theme.textStyles.subtitle1,
    color: theme.colors.primary,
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

export default VehicleTypeSelector;

