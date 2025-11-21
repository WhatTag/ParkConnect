/**
 * Input Component - Reusable text input with label and validation
 */

import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme';
import type { InputProps } from '../../types';

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  required = false,
  error,
  leftIcon,
  rightIcon,
  keyboardType = 'default',
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  editable = true,
  autoCapitalize = 'none',
  onBlur,
  style,
}) => {
  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderWidth: 1,
      borderColor: error ? theme.colors.error : theme.colors.border,
      borderRadius: theme.borderRadius.md,
      backgroundColor: editable ? theme.colors.surface : theme.colors.gray100,
    };

    if (multiline) {
      baseStyle.height = undefined;
      baseStyle.minHeight = theme.inputHeight.medium * numberOfLines;
    } else {
      baseStyle.height = theme.inputHeight.medium;
    }

    return baseStyle;
  };

  return (
    <View style={styles.wrapper}>
      {/* Label */}
      <View style={styles.labelContainer}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      </View>

      {/* Input Container */}
      <View style={[styles.container, getContainerStyle()]}>
        {/* Left Icon */}
        {leftIcon && (
          <Icon
            name={leftIcon}
            size={theme.iconSize.md}
            color={theme.colors.textSecondary}
            style={styles.leftIcon}
          />
        )}

        {/* Text Input */}
        <TextInput
          style={[
            styles.input,
            multiline && styles.multilineInput,
            leftIcon && styles.inputWithLeftIcon,
            rightIcon && styles.inputWithRightIcon,
            style,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textHint}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          editable={editable}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          onBlur={onBlur}
        />

        {/* Right Icon */}
        {rightIcon && (
          <Icon
            name={rightIcon}
            size={theme.iconSize.md}
            color={theme.colors.textSecondary}
            style={styles.rightIcon}
          />
        )}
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
    marginBottom: theme.spacing.xs,
  },
  label: {
    ...theme.textStyles.label,
    color: theme.colors.textPrimary,
  },
  required: {
    color: theme.colors.error,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  input: {
    flex: 1,
    ...theme.textStyles.body1,
    color: theme.colors.textPrimary,
    paddingVertical: theme.spacing.sm,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingTop: theme.spacing.md,
  },
  inputWithLeftIcon: {
    paddingLeft: theme.spacing.xs,
  },
  inputWithRightIcon: {
    paddingRight: theme.spacing.xs,
  },
  leftIcon: {
    marginRight: theme.spacing.xs,
  },
  rightIcon: {
    marginLeft: theme.spacing.xs,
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

export default Input;

