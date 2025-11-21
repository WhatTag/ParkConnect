/**
 * Change PIN Screen - Allow admin to change their PIN
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Button, Input } from '../components/common';
import { verifyAdminPIN, setAdminPin } from '../services/database/settingsService';
import { switchMode } from '../services/modeService';
import type { ChangePinScreenNavigationProp } from '../navigation/types';

export const ChangePinScreen: React.FC = () => {
  const navigation = useNavigation<ChangePinScreenNavigationProp>();
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);

  // Validation errors
  const [currentPinError, setCurrentPinError] = useState('');
  const [newPinError, setNewPinError] = useState('');
  const [confirmPinError, setConfirmPinError] = useState('');

  const validateCurrentPin = (pin: string): boolean => {
    if (!pin || pin.length === 0) {
      setCurrentPinError('Current PIN is required');
      return false;
    }
    if (pin.length < 4) {
      setCurrentPinError('PIN must be at least 4 digits');
      return false;
    }
    if (!/^\d+$/.test(pin)) {
      setCurrentPinError('PIN must contain only numbers');
      return false;
    }
    setCurrentPinError('');
    return true;
  };

  const validateNewPin = (pin: string): boolean => {
    if (!pin || pin.length === 0) {
      setNewPinError('New PIN is required');
      return false;
    }
    if (pin.length < 4) {
      setNewPinError('PIN must be at least 4 digits');
      return false;
    }
    if (!/^\d+$/.test(pin)) {
      setNewPinError('PIN must contain only numbers');
      return false;
    }
    if (pin === currentPin) {
      setNewPinError('New PIN must be different from current PIN');
      return false;
    }
    setNewPinError('');
    return true;
  };

  const validateConfirmPin = (pin: string): boolean => {
    if (!pin || pin.length === 0) {
      setConfirmPinError('Please confirm your new PIN');
      return false;
    }
    if (pin !== newPin) {
      setConfirmPinError('PINs do not match');
      return false;
    }
    setConfirmPinError('');
    return true;
  };

  const handleSave = async () => {
    // Validate all fields
    const isCurrentValid = validateCurrentPin(currentPin);
    const isNewValid = validateNewPin(newPin);
    const isConfirmValid = validateConfirmPin(confirmPin);

    if (!isCurrentValid || !isNewValid || !isConfirmValid) {
      return;
    }

    setLoading(true);

    try {
      // Verify current PIN
      const isCurrentPinCorrect = await verifyAdminPIN(currentPin);
      if (!isCurrentPinCorrect) {
        setCurrentPinError('Current PIN is incorrect');
        setLoading(false);
        return;
      }

      // Save new PIN
      await setAdminPin(newPin);

      // Show success message
      Alert.alert(
        'Success',
        'PIN changed successfully. Please log in again with your new PIN.',
        [
          {
            text: 'OK',
            onPress: async () => {
              // Log out admin (switch to Resident mode)
              await switchMode('Resident');
              
              // Navigate back to home
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            },
          },
        ]
      );
    } catch (error) {
      console.error('❌ Error changing PIN:', error);
      Alert.alert('Error', 'Failed to change PIN. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="shield-key" size={48} color={theme.colors.primary} />
          <Text style={styles.title}>Change Admin PIN</Text>
          <Text style={styles.subtitle}>
            Enter your current PIN and choose a new one
          </Text>
        </View>

        {/* Current PIN */}
        <View style={styles.inputSection}>
          <Input
            label="Current PIN"
            value={currentPin}
            onChangeText={(text) => {
              setCurrentPin(text);
              if (currentPinError) validateCurrentPin(text);
            }}
            onBlur={() => validateCurrentPin(currentPin)}
            placeholder="Enter current PIN"
            keyboardType="numeric"
            secureTextEntry
            maxLength={6}
            error={currentPinError}
            leftIcon="lock"
            required
          />
        </View>

        {/* New PIN */}
        <View style={styles.inputSection}>
          <Input
            label="New PIN"
            value={newPin}
            onChangeText={(text) => {
              setNewPin(text);
              if (newPinError) validateNewPin(text);
              if (confirmPin && confirmPinError) validateConfirmPin(confirmPin);
            }}
            onBlur={() => validateNewPin(newPin)}
            placeholder="Enter new PIN (min 4 digits)"
            keyboardType="numeric"
            secureTextEntry
            maxLength={6}
            error={newPinError}
            leftIcon="lock-plus"
            required
          />
        </View>

        {/* Confirm New PIN */}
        <View style={styles.inputSection}>
          <Input
            label="Confirm New PIN"
            value={confirmPin}
            onChangeText={(text) => {
              setConfirmPin(text);
              if (confirmPinError) validateConfirmPin(text);
            }}
            onBlur={() => validateConfirmPin(confirmPin)}
            placeholder="Re-enter new PIN"
            keyboardType="numeric"
            secureTextEntry
            maxLength={6}
            error={confirmPinError}
            leftIcon="lock-check"
            required
          />
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Icon name="information" size={20} color={theme.colors.info} />
          <Text style={styles.infoText}>
            After changing your PIN, you will be logged out and need to log in again with your new PIN.
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Cancel"
            onPress={handleCancel}
            variant="outlined"
            style={styles.halfButton}
            disabled={loading}
          />
          <Button
            title="Save"
            onPress={handleSave}
            variant="primary"
            style={styles.halfButton}
            loading={loading}
            disabled={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    ...theme.textStyles.h5,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.textStyles.body2,
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
  inputSection: {
    marginBottom: theme.spacing.md,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: theme.colors.infoLight,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  infoText: {
    ...theme.textStyles.body2,
    color: theme.colors.info,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  halfButton: {
    flex: 1,
  },
});

export default ChangePinScreen;

