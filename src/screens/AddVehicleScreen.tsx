/**
 * Add/Edit Vehicle Screen - Redesigned with better UX and validation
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
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Button, Input, RadioButton } from '../components/common';
import type { RadioOption } from '../components/common';
import type {
  AddVehicleScreenNavigationProp,
  AddVehicleScreenRouteProp,
} from '../navigation/types';
import {
  addVehicle,
  updateVehicle,
  vehicleNumberExists,
  getExistingVehiclesForResident,
  getVehicleWithOwnerInfo,
  getResidentByUnitNumber,
  addVisitor,
} from '../services/database';
import type { VehicleType, VehicleCategory, Vehicle } from '../types';
import { useModeContext } from '../context/ModeContext';
import { getAllowedVehicleCategories } from '../services/permissionService';

type UnitType = 'Apartments' | 'Villas' | 'Others';

export const AddVehicleScreen: React.FC = () => {
  const navigation = useNavigation<AddVehicleScreenNavigationProp>();
  const route = useRoute<AddVehicleScreenRouteProp>();
  const { currentMode } = useModeContext();

  const isEditMode = route.params?.mode === 'edit';
  const existingVehicle = route.params?.vehicle;
  const scannedNumber = route.params?.scannedNumber; // Pre-filled from scan
  const isFromScan = !!scannedNumber; // Flag to indicate vehicle number came from scan

  // Form state
  const [category, setCategory] = useState<VehicleCategory>('Owner'); // Default: Resident
  const [unitType, setUnitType] = useState<UnitType>('Apartments'); // Default: Apartments
  const [unitNumber, setUnitNumber] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Initialize form data in edit mode or with scanned number
  useEffect(() => {
    if (isEditMode && existingVehicle) {
      setCategory(existingVehicle.category);
      setVehicleNumber(existingVehicle.vehicle_number);
      setVehicleType(existingVehicle.vehicle_type);
      setOwnerName(existingVehicle.owner_name);
      setPhone(existingVehicle.phone);
      setUnitNumber(existingVehicle.apartment_number);
      setNotes(existingVehicle.notes || '');
    } else if (scannedNumber) {
      // Pre-fill vehicle number from scan
      setVehicleNumber(scannedNumber);
    }
  }, [isEditMode, existingVehicle, scannedNumber]);

  // Auto-fill unit number when "Others" is selected
  useEffect(() => {
    if (unitType === 'Others') {
      setUnitNumber('666');
    } else if (unitNumber === '666') {
      setUnitNumber('');
    }
  }, [unitType]);

  // Helper function to determine block name based on unit number (for Apartments)
  const getBlockName = (unitNum: string): string | null => {
    if (!unitNum || unitType !== 'Apartments') return null;

    const numericPart = parseInt(unitNum, 10);
    if (isNaN(numericPart)) return null;

    const lastTwoDigits = numericPart % 100;

    // A-Block: 01-03, 17-18
    if ((lastTwoDigits >= 1 && lastTwoDigits <= 3) || (lastTwoDigits >= 17 && lastTwoDigits <= 18)) {
      return 'A-Block';
    }

    // B-Block: 04-16
    if (lastTwoDigits >= 4 && lastTwoDigits <= 16) {
      return 'B-Block';
    }

    return null;
  };

  // Validate unit number based on unit type
  const validateUnitNumber = (value: string): string | null => {
    if (!value.trim()) {
      return 'Unit number is required';
    }

    if (unitType === 'Apartments') {
      const num = parseInt(value, 10);
      if (isNaN(num) || value.length !== 3) {
        return 'Enter 3-digit apartment number (e.g., 315)';
      }

      const floor = Math.floor(num / 100);
      const unit = num % 100;

      if (floor < 1 || floor > 5) {
        return 'Invalid floor. Valid floors: 1-5';
      }

      if (unit < 1 || unit > 18) {
        return 'Invalid unit number. Valid ranges: 101-118, 201-218, 301-318, 401-418, 501-518';
      }

      return null;
    }

    if (unitType === 'Villas') {
      const num = parseInt(value, 10);
      if (isNaN(num) || num < 1 || num > 7) {
        return 'Invalid villa number. Valid range: 1-7';
      }
      return null;
    }

    if (unitType === 'Others') {
      if (value !== '666') {
        return 'Unit number must be 666 for Others category';
      }
      return null;
    }

    return null;
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const newErrors: Record<string, string> = {};

      // Validate all fields
      if (!category) {
        newErrors.category = 'Please select a category';
      }

      if (!unitType) {
        newErrors.unitType = 'Please select a unit type';
      }

      const unitError = validateUnitNumber(unitNumber);
      if (unitError) {
        newErrors.unitNumber = unitError;
      }

      if (!vehicleNumber.trim()) {
        newErrors.vehicleNumber = 'Vehicle number is required';
      } else if (vehicleNumber.trim().length < 4) {
        newErrors.vehicleNumber = 'Vehicle number must be at least 4 characters';
      }

      if (!vehicleType) {
        newErrors.vehicleType = 'Please select a vehicle type';
      }

      if (!ownerName.trim()) {
        newErrors.ownerName = 'Vehicle owner name is required';
      }

      if (!phone.trim()) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^\d{10}$/.test(phone.trim())) {
        newErrors.phone = 'Please enter a valid 10-digit phone number';
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        Alert.alert('Validation Error', 'Please fix the errors and try again');
        return;
      }

      // Category-specific validation and linking logic
      if (category === 'Owner') {
        // For Residents: Check for existing vehicles
        if (!isEditMode) {
          const existingVehicles = await getExistingVehiclesForResident(
            ownerName.trim(),
            phone.trim(),
            unitNumber.trim()
          );

          if (existingVehicles.length > 0) {
            // Show confirmation dialog
            const vehicleNumbers = existingVehicles.map(v => v.vehicle_number).join(', ');
            const count = existingVehicles.length;

            Alert.alert(
              'Existing Vehicles Found',
              `You already have ${count} vehicle(s) registered: ${vehicleNumbers}. Do you want to add another vehicle?`,
              [
                {
                  text: 'No, Cancel',
                  style: 'cancel',
                  onPress: () => {
                    setLoading(false);
                  },
                },
                {
                  text: 'Yes, Add Vehicle',
                  onPress: async () => {
                    await proceedWithSave();
                  },
                },
              ],
              { cancelable: false }
            );
            return; // Wait for user response
          }
        }
      }

      // Proceed with save
      await proceedWithSave();
    } catch (error) {
      console.error('❌ Error saving vehicle:', error);
      Alert.alert('Error', 'Failed to save vehicle');
      setLoading(false);
    }
  };

  const proceedWithSave = async () => {
    try {
      // Check for duplicate vehicle number (global uniqueness)
      if (!isEditMode || vehicleNumber !== existingVehicle?.vehicle_number) {
        // For Residents and Staff: Enforce global uniqueness
        if (category === 'Owner' || category === 'Staff') {
          const existingVehicleInfo = await getVehicleWithOwnerInfo(vehicleNumber.toUpperCase());

          if (existingVehicleInfo) {
            setErrors({ vehicleNumber: 'Vehicle number already exists' });
            Alert.alert(
              'Duplicate Vehicle Number',
              `This vehicle number is already registered to ${existingVehicleInfo.ownerName} in Unit ${existingVehicleInfo.unitNumber}`
            );
            setLoading(false);
            return;
          }
        }

        // For Visitors: Allow re-entry only if previous entry was removed
        if (category === 'Visitor') {
          const exists = await vehicleNumberExists(
            vehicleNumber.toUpperCase(),
            existingVehicle?.id
          );

          if (exists) {
            setErrors({ vehicleNumber: 'This visitor vehicle is already active' });
            Alert.alert(
              'Duplicate Visitor Vehicle',
              'This visitor vehicle is currently active. Please check out the existing entry before adding it again.'
            );
            setLoading(false);
            return;
          }
        }
      }

      // Prepare data for saving
      const vehicleData: any = {
        vehicle_number: vehicleNumber.toUpperCase(),
        owner_name: ownerName.trim(),
        phone: phone.trim(),
        apartment_number: unitNumber.trim(),
        vehicle_type: vehicleType!,
        category: category!,
        notes: notes.trim(),
      };

      // For visitors: Look up the unit ID to link visitor to the host resident
      if (category === 'Visitor') {
        try {
          const unit = await getResidentByUnitNumber(unitNumber.trim());
          if (unit) {
            vehicleData.visiting_unit_id = unit.id;
            console.log(`✅ Visitor linked to unit ${unit.unit_number} (ID: ${unit.id})`);
          } else {
            console.warn(`⚠️ Unit ${unitNumber.trim()} not found. Visitor will not be linked to a resident.`);
          }
        } catch (error) {
          console.error('❌ Error looking up unit for visitor:', error);
          // Continue without linking - visitor will still be saved
        }
      }

      if (isEditMode && existingVehicle?.id) {
        await updateVehicle(existingVehicle.id, vehicleData);
        Alert.alert('Success', 'Vehicle updated successfully');
      } else {
        const vehicleId = await addVehicle(vehicleData);

        // For visitors: Create a visit log entry to mark them as "active"
        if (category === 'Visitor') {
          try {
            await addVisitor({
              vehicle_id: vehicleId,
              entry_time: new Date().toISOString(),
            });
            console.log('✅ Visit log entry created for visitor vehicle:', vehicleId);
          } catch (error) {
            console.error('❌ Error creating visit log entry:', error);
            // Don't fail the whole operation if visit log creation fails
          }
        }

        Alert.alert('Success', 'Vehicle added successfully');
      }

      navigation.goBack();
    } catch (error) {
      console.error('❌ Error in proceedWithSave:', error);
      Alert.alert('Error', 'Failed to save vehicle');
    } finally {
      setLoading(false);
    }
  };

  // Category options for tab-style design - filtered by role permissions
  const allCategoryOptions = [
    { value: 'Owner', label: 'Resident', icon: 'home-account' },
    { value: 'Visitor', label: 'Visitor', icon: 'account-clock' },
    { value: 'Staff', label: 'Staff', icon: 'account-hard-hat' },
  ];

  // Filter categories based on user role permissions
  const allowedCategories = getAllowedVehicleCategories(currentMode);
  const categoryOptions = allCategoryOptions.filter(option =>
    allowedCategories.includes(option.value)
  );

  // Unit type options for minimal radio design
  const unitTypeOptions = [
    { value: 'Apartments', label: 'Apartments', icon: 'office-building' },
    { value: 'Villas', label: 'Villas', icon: 'home-variant' },
    { value: 'Others', label: 'Others', icon: 'dots-horizontal' },
  ];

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
          {/* 1. Category Selection - Tab Style */}
          <View style={styles.categoryWrapper}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>
                Category
                <Text style={styles.required}> *</Text>
              </Text>
            </View>

            <View style={styles.tabContainer}>
              {categoryOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.tab,
                    category === option.value && styles.tabActive,
                  ]}
                  onPress={() => {
                    setCategory(option.value as VehicleCategory);
                    setErrors((prev) => ({ ...prev, category: '' }));
                  }}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={option.icon}
                    size={20}
                    color={category === option.value ? theme.colors.primary : theme.colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.tabText,
                      category === option.value && styles.tabTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {errors.category && (
              <View style={styles.errorContainer}>
                <Icon
                  name="alert-circle"
                  size={theme.iconSize.sm}
                  color={theme.colors.error}
                  style={styles.errorIcon}
                />
                <Text style={styles.errorText}>{errors.category}</Text>
              </View>
            )}
          </View>

          {/* 2. Unit Type Selection - Minimal Radio Style */}
          <View style={styles.unitTypeWrapper}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>
                Unit Type
                <Text style={styles.required}> *</Text>
              </Text>
            </View>

            <View style={styles.minimalRadioContainer}>
              {unitTypeOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.minimalRadioOption}
                  onPress={() => {
                    setUnitType(option.value as UnitType);
                    setErrors((prev) => ({ ...prev, unitType: '', unitNumber: '' }));
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.radioCircle}>
                    {unitType === option.value && (
                      <View style={styles.radioCircleSelected} />
                    )}
                  </View>
                  <Icon
                    name={option.icon}
                    size={18}
                    color={unitType === option.value ? theme.colors.primary : theme.colors.textSecondary}
                    style={styles.minimalRadioIcon}
                  />
                  <Text
                    style={[
                      styles.minimalRadioText,
                      unitType === option.value && styles.minimalRadioTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {errors.unitType && (
              <View style={styles.errorContainer}>
                <Icon
                  name="alert-circle"
                  size={theme.iconSize.sm}
                  color={theme.colors.error}
                  style={styles.errorIcon}
                />
                <Text style={styles.errorText}>{errors.unitType}</Text>
              </View>
            )}
          </View>

          {/* 3. Unit Number Input */}
          {unitType === 'Others' ? (
            // Read-only field for "Others"
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyLabel}>Unit Number</Text>
              <View style={styles.readOnlyValueContainer}>
                <Icon
                  name="home"
                  size={20}
                  color={theme.colors.textSecondary}
                  style={styles.readOnlyIcon}
                />
                <Text style={styles.readOnlyValue}>666</Text>
              </View>
              <Text style={styles.helperText}>Not associated with any unit</Text>
            </View>
          ) : (
            <Input
              label="Unit Number"
              value={unitNumber}
              onChangeText={(value) => {
                setUnitNumber(value);
                setErrors((prev) => ({ ...prev, unitNumber: '' }));
              }}
              placeholder={unitType === 'Apartments' ? 'e.g., 315' : 'e.g., 3'}
              required
              error={errors.unitNumber}
              leftIcon="home"
              keyboardType="numeric"
              maxLength={unitType === 'Apartments' ? 3 : 1}
            />
          )}

          {/* Block Name Indicator (for Apartments only) */}
          {unitType === 'Apartments' && unitNumber && getBlockName(unitNumber) && (
            <View style={styles.blockInfoContainer}>
              <Icon
                name="office-building"
                size={24}
                color={theme.colors.primary}
                style={styles.blockIcon}
              />
              <View style={styles.blockInfoTextContainer}>
                <Text style={styles.blockInfoLabel}>BLOCK</Text>
                <Text style={styles.blockInfoText}>
                  {getBlockName(unitNumber)}
                </Text>
              </View>
            </View>
          )}

          {/* Villa Section Indicator */}
          {unitType === 'Villas' && unitNumber && (
            <View style={styles.blockInfoContainer}>
              <Icon
                name="home-variant"
                size={24}
                color={theme.colors.primary}
                style={styles.blockIcon}
              />
              <View style={styles.blockInfoTextContainer}>
                <Text style={styles.blockInfoLabel}>SECTION</Text>
                <Text style={styles.blockInfoText}>Villa Section</Text>
              </View>
            </View>
          )}

          {/* 4. Vehicle Number Input (Stable - no real-time formatting) */}
          <View>
            <Input
              label="Vehicle Number"
              value={vehicleNumber}
              onChangeText={(value) => {
                setVehicleNumber(value);
                setErrors((prev) => ({ ...prev, vehicleNumber: '' }));
              }}
              onBlur={() => {
                // Format to uppercase only when user finishes editing
                setVehicleNumber(vehicleNumber.toUpperCase().trim());
              }}
              placeholder="KA01AB1234"
              required
              error={errors.vehicleNumber}
              leftIcon="car"
              autoCapitalize="characters"
              maxLength={15}
            />
            {isFromScan && (
              <View style={styles.scanIndicator}>
                <Icon name="camera-iris" size={16} color={theme.colors.primary} />
                <Text style={styles.scanIndicatorText}>Pre-filled from scan (editable)</Text>
              </View>
            )}
          </View>

          {/* 5. Vehicle Type Selection (Compact Icon-Based) */}
          <View style={styles.vehicleTypeWrapper}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>
                Vehicle Type
                <Text style={styles.required}> *</Text>
              </Text>
            </View>

            <View style={styles.vehicleTypeContainer}>
              {/* Two-Wheeler */}
              <TouchableOpacity
                style={[
                  styles.vehicleTypeOption,
                  vehicleType === '2W' && styles.vehicleTypeSelected,
                  errors.vehicleType && styles.vehicleTypeError,
                ]}
                onPress={() => {
                  setVehicleType('2W');
                  setErrors((prev) => ({ ...prev, vehicleType: '' }));
                }}
                activeOpacity={0.7}
              >
                <Icon
                  name="motorbike"
                  size={32}
                  color={vehicleType === '2W' ? theme.colors.primary : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.vehicleTypeText,
                    vehicleType === '2W' && styles.vehicleTypeTextSelected,
                  ]}
                >
                  2W
                </Text>
              </TouchableOpacity>

              {/* Four-Wheeler */}
              <TouchableOpacity
                style={[
                  styles.vehicleTypeOption,
                  vehicleType === '4W' && styles.vehicleTypeSelected,
                  errors.vehicleType && styles.vehicleTypeError,
                ]}
                onPress={() => {
                  setVehicleType('4W');
                  setErrors((prev) => ({ ...prev, vehicleType: '' }));
                }}
                activeOpacity={0.7}
              >
                <Icon
                  name="car"
                  size={32}
                  color={vehicleType === '4W' ? theme.colors.primary : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.vehicleTypeText,
                    vehicleType === '4W' && styles.vehicleTypeTextSelected,
                  ]}
                >
                  4W
                </Text>
              </TouchableOpacity>
            </View>

            {errors.vehicleType && (
              <View style={styles.errorContainer}>
                <Icon
                  name="alert-circle"
                  size={theme.iconSize.sm}
                  color={theme.colors.error}
                  style={styles.errorIcon}
                />
                <Text style={styles.errorText}>{errors.vehicleType}</Text>
              </View>
            )}
          </View>

          {/* 6. Vehicle Owner Name */}
          <Input
            label="Vehicle Owner Name"
            value={ownerName}
            onChangeText={(value) => {
              setOwnerName(value);
              setErrors((prev) => ({ ...prev, ownerName: '' }));
            }}
            placeholder="Enter vehicle owner name"
            required
            error={errors.ownerName}
            leftIcon="account"
            autoCapitalize="words"
          />

          {/* 7. Phone Number */}
          <Input
            label="Phone Number"
            value={phone}
            onChangeText={(value) => {
              setPhone(value);
              setErrors((prev) => ({ ...prev, phone: '' }));
            }}
            placeholder="10-digit mobile number"
            required
            error={errors.phone}
            leftIcon="phone"
            keyboardType="phone-pad"
            maxLength={10}
          />

          {/* 8. Notes (Optional) */}
          <Input
            label="Notes (Optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Additional information..."
            multiline
            numberOfLines={3}
            leftIcon="note-text"
          />

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Button
              title="Cancel"
              onPress={() => navigation.goBack()}
              variant="outlined"
              style={styles.halfButton}
            />
            <Button
              title={isEditMode ? 'Update' : 'Save Vehicle'}
              onPress={handleSave}
              loading={loading}
              icon={isEditMode ? 'check' : 'plus'}
              style={styles.halfButton}
            />
          </View>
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
  },
  // Category Tab-Style Design
  categoryWrapper: {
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
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    ...theme.textStyles.body2,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  tabTextActive: {
    ...theme.textStyles.subtitle2,
    color: theme.colors.primary,
    fontFamily: theme.fontFamily.medium,
  },
  // Unit Type Minimal Radio Design
  unitTypeWrapper: {
    marginBottom: theme.spacing.md,
  },
  minimalRadioContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  minimalRadioOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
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
  minimalRadioIcon: {
    marginRight: theme.spacing.xs,
  },
  minimalRadioText: {
    ...theme.textStyles.body2,
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
  minimalRadioTextSelected: {
    ...theme.textStyles.subtitle2,
    color: theme.colors.primary,
    fontFamily: theme.fontFamily.medium,
  },
  // Block/Section Info Container
  blockInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginTop: -theme.spacing.sm,
    marginBottom: theme.spacing.md,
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
  // Read-Only Field (for "Others" unit type)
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
  helperText: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    fontStyle: 'italic',
  },
  // Vehicle Type Selector (Compact Icon-Based)
  vehicleTypeWrapper: {
    marginBottom: theme.spacing.md,
  },
  vehicleTypeContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  vehicleTypeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  vehicleTypeSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  vehicleTypeError: {
    borderColor: theme.colors.error,
  },
  vehicleTypeText: {
    ...theme.textStyles.body2,
    marginTop: theme.spacing.xs,
    color: theme.colors.textSecondary,
  },
  vehicleTypeTextSelected: {
    ...theme.textStyles.subtitle2,
    color: theme.colors.primary,
    fontFamily: theme.fontFamily.bold,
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
  // Action Buttons
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  halfButton: {
    flex: 1,
  },
  // Scan Indicator
  scanIndicator: {
    position: 'absolute',
    top: 8,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    gap: 4,
  },
  scanIndicatorText: {
    ...theme.textStyles.caption,
    color: theme.colors.primary,
    fontSize: 11,
    fontFamily: theme.fontFamily.medium,
  },
  readOnlyInput: {
    backgroundColor: theme.colors.gray100,
  },
});

export default AddVehicleScreen;

