/**
 * RadioButton Component - Horizontal radio button group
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

export interface RadioOption {
  value: string;
  label: string;
  icon?: string;
}

interface RadioButtonProps {
  label: string;
  options: RadioOption[];
  value: string | null;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
}

export const RadioButton: React.FC<RadioButtonProps> = ({
  label,
  options,
  value,
  onChange,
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

      {/* Options - Horizontal Layout */}
      <View style={styles.optionsContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.option,
              value === option.value && styles.optionSelected,
              error && styles.optionError,
            ]}
            onPress={() => onChange(option.value)}
            activeOpacity={0.7}
          >
            <View style={styles.radioCircle}>
              {value === option.value && <View style={styles.radioCircleSelected} />}
            </View>
            {option.icon && (
              <Icon
                name={option.icon}
                size={18}
                color={value === option.value ? theme.colors.primary : theme.colors.textSecondary}
                style={styles.optionIcon}
              />
            )}
            <Text
              style={[
                styles.optionText,
                value === option.value && styles.optionTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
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
    gap: theme.spacing.sm,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  optionError: {
    borderColor: theme.colors.error,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.xs,
  },
  radioCircleSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary,
  },
  optionIcon: {
    marginRight: theme.spacing.xs,
  },
  optionText: {
    ...theme.textStyles.body2,
    color: theme.colors.textSecondary,
  },
  optionTextSelected: {
    ...theme.textStyles.subtitle2,
    color: theme.colors.primary,
    fontFamily: theme.fontFamily.medium,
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

export default RadioButton;

