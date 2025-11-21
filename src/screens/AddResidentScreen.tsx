/**
 * Add/Edit Resident Screen - Form for adding or editing resident information
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Input, Button } from '../components/common';
import type {
  AddResidentScreenNavigationProp,
  AddResidentScreenRouteProp,
} from '../navigation/types';
import { addUnit, updateResident } from '../services/database';

export const AddResidentScreen: React.FC = () => {
  const navigation = useNavigation<AddResidentScreenNavigationProp>();
  const route = useRoute<AddResidentScreenRouteProp>();
  const isEditMode = route.params?.mode === 'edit';
  const existingResident = route.params?.resident;
  const prefilledUnitNumber = route.params?.unitNumber; // Get pre-filled unit number from navigation

  const [unitNumber, setUnitNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditMode && existingResident) {
      setUnitNumber(existingResident.unit_number);
      setOwnerName(existingResident.owner_name || '');
      setOwnerPhone(existingResident.owner_phone || '');
    } else if (prefilledUnitNumber) {
      // Pre-fill unit number when navigating from layout
      setUnitNumber(prefilledUnitNumber);
    }
  }, [isEditMode, existingResident, prefilledUnitNumber]);

  const validateForm = (): boolean => {
    if (!unitNumber.trim()) {
      Alert.alert('Validation Error', 'Please enter unit number');
      return false;
    }

    if (!ownerName.trim()) {
      Alert.alert('Validation Error', 'Please enter resident name');
      return false;
    }

    if (!ownerPhone.trim()) {
      Alert.alert('Validation Error', 'Please enter phone number');
      return false;
    }

    // Basic phone validation (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(ownerPhone.replace(/\s/g, ''))) {
      Alert.alert('Validation Error', 'Please enter a valid 10-digit phone number');
      return false;
    }

    return true;
  };

  // Helper function to normalize unit number (remove building prefix if present)
  const normalizeUnitNumber = (input: string): string => {
    // Remove any letter prefix (e.g., "B-315" -> "315", "A-101" -> "101")
    const normalized = input.trim().toUpperCase().replace(/^[A-Z]-/, '');
    return normalized;
  };

  // Helper function to determine block name based on unit number
  const getBlockName = (unitNum: string): string | null => {
    if (!unitNum) return null;

    const normalized = normalizeUnitNumber(unitNum);
    const numericPart = parseInt(normalized, 10);

    if (isNaN(numericPart)) {
      // Handle Villa units
      if (normalized.startsWith('VILLA')) {
        return 'Villa Section';
      }
      return null;
    }

    // Extract last two digits to determine position in floor
    const lastTwoDigits = numericPart % 100;

    // A-Block units: 01-03, 17-18 (first 3 and last 2 units on each floor)
    if ((lastTwoDigits >= 1 && lastTwoDigits <= 3) || (lastTwoDigits >= 17 && lastTwoDigits <= 18)) {
      return 'A-Block';
    }

    // B-Block units: 04-16 (middle units on each floor)
    if (lastTwoDigits >= 4 && lastTwoDigits <= 16) {
      return 'B-Block';
    }

    return null;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      if (isEditMode && existingResident) {
        // Update existing resident
        await updateResident(existingResident.id, {
          owner_name: ownerName.trim(),
          owner_phone: ownerPhone.trim(),
          is_occupied: true,
        });

        Alert.alert('Success', 'Resident updated successfully', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        // Add new resident - First normalize and check if unit exists
        const { getResidentByUnitNumber } = require('../services/database');
        const normalizedUnitNumber = normalizeUnitNumber(unitNumber);
        const existingUnit = await getResidentByUnitNumber(normalizedUnitNumber);

        if (existingUnit) {
          // Check if unit is already occupied
          if (existingUnit.is_occupied && existingUnit.owner_name) {
            Alert.alert(
              'Unit Already Occupied',
              `Unit ${normalizedUnitNumber} is already occupied by ${existingUnit.owner_name}. Do you want to update the resident information?`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Update',
                  onPress: async () => {
                    await updateResident(existingUnit.id, {
                      owner_name: ownerName.trim(),
                      owner_phone: ownerPhone.trim(),
                      is_occupied: true,
                    });
                    Alert.alert('Success', 'Resident updated successfully', [
                      { text: 'OK', onPress: () => navigation.goBack() },
                    ]);
                  },
                },
              ]
            );
            return;
          }

          // Unit exists and is vacant - update it with resident information
          await updateResident(existingUnit.id, {
            owner_name: ownerName.trim(),
            owner_phone: ownerPhone.trim(),
            is_occupied: true,
          });

          Alert.alert('Success', 'Resident added successfully', [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]);
        } else {
          // Unit doesn't exist - show helpful error
          Alert.alert(
            'Unit Not Found',
            `Unit ${normalizedUnitNumber} does not exist in the property.\n\nPlease use the correct format:\n• Apartments: 101-118, 201-218, 301-318, 401-418, 501-518\n• Villas: Villa-1 to Villa-7`,
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error: any) {
      console.error('❌ Error saving resident:', error);
      Alert.alert('Error', 'Failed to save resident. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text style={styles.formTitle}>
            {isEditMode ? 'Edit Resident' : 'Add New Resident'}
          </Text>

          {/* Display Block Name as First Field */}
          {unitNumber && getBlockName(unitNumber) && (
            <View style={styles.blockInfoContainer}>
              <Icon
                name="office-building"
                size={24}
                color={theme.colors.primary}
                style={styles.blockIcon}
              />
              <View style={styles.blockInfoTextContainer}>
                <Text style={styles.blockInfoLabel}>Block</Text>
                <Text style={styles.blockInfoText}>
                  {getBlockName(unitNumber)}
                </Text>
              </View>
            </View>
          )}

          {/* Unit Number - Read Only */}
          <View style={styles.readOnlyField}>
            <Text style={styles.readOnlyLabel}>Unit Number</Text>
            <View style={styles.readOnlyValueContainer}>
              <Icon
                name="home"
                size={20}
                color={theme.colors.textSecondary}
                style={styles.readOnlyIcon}
              />
              <Text style={styles.readOnlyValue}>{unitNumber || 'N/A'}</Text>
            </View>
          </View>

          <Input
            label="Resident Name *"
            value={ownerName}
            onChangeText={setOwnerName}
            placeholder="Enter resident name"
            leftIcon="account"
            autoCapitalize="words"
          />

          <Input
            label="Phone Number *"
            value={ownerPhone}
            onChangeText={setOwnerPhone}
            placeholder="10-digit mobile number"
            leftIcon="phone"
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="outlined"
            style={styles.halfButton}
          />
          <Button
            title={isEditMode ? 'Update' : 'Save'}
            onPress={handleSave}
            loading={loading}
            style={styles.halfButton}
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
    padding: theme.spacing.md,
    paddingBottom: 120, // Extra padding to ensure buttons are above bottom navigation
  },
  form: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
    marginBottom: theme.spacing.md,
  },
  formTitle: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  blockInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    ...theme.shadows.sm,
  },
  blockIcon: {
    marginRight: theme.spacing.md,
  },
  blockInfoTextContainer: {
    flex: 1,
  },
  blockInfoLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  blockInfoText: {
    ...theme.textStyles.h3,
    color: theme.colors.primary,
    fontFamily: theme.fontFamily.bold,
  },
  readOnlyField: {
    marginBottom: theme.spacing.md,
  },
  readOnlyLabel: {
    ...theme.textStyles.label,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  readOnlyValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  readOnlyIcon: {
    marginRight: theme.spacing.sm,
  },
  readOnlyValue: {
    ...theme.textStyles.body1,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamily.medium,
    fontSize: theme.fontSize.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  halfButton: {
    flex: 1,
  },
});

export default AddResidentScreen;

