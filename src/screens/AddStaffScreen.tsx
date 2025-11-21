/**
 * Add/Edit Staff Screen - Form for adding or editing staff members
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Input, Button } from '../components/common';
import type {
  AddStaffScreenNavigationProp,
  AddStaffScreenRouteProp,
} from '../navigation/types';
import { addStaff, updateStaff, getAllCommonAreas } from '../services/database';
import type { CommonArea, StaffRole } from '../types';

const STAFF_ROLES: StaffRole[] = ['Security', 'Maintenance', 'Housekeeping', 'Other'];

export const AddStaffScreen: React.FC = () => {
  const navigation = useNavigation<AddStaffScreenNavigationProp>();
  const route = useRoute<AddStaffScreenRouteProp>();
  const { staff, mode, commonAreaId } = route.params;

  const [name, setName] = useState(staff?.name || '');
  const [phone, setPhone] = useState(staff?.phone || '');
  const [role, setRole] = useState<StaffRole>(staff?.role || 'Security');
  const [selectedCommonAreaId, setSelectedCommonAreaId] = useState<number | undefined>(
    staff?.common_area_id || commonAreaId
  );
  const [notes, setNotes] = useState(staff?.notes || '');
  const [commonAreas, setCommonAreas] = useState<CommonArea[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadCommonAreas();
  }, []);

  const loadCommonAreas = async () => {
    try {
      const areas = await getAllCommonAreas();
      setCommonAreas(areas);
    } catch (error) {
      console.error('❌ Error loading common areas:', error);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(phone.trim())) {
      newErrors.phone = 'Phone number must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getRoleIcon = (r: StaffRole): string => {
    switch (r) {
      case 'Security':
        return 'shield-account';
      case 'Maintenance':
        return 'tools';
      case 'Housekeeping':
        return 'broom';
      default:
        return 'account-hard-hat';
    }
  };

  const getCommonAreaIcon = (type: string): string => {
    switch (type) {
      case 'Office':
        return 'office-building-marker';
      case 'CommunityHall':
        return 'account-group';
      case 'WatchmanRoom':
        return 'shield-account';
      default:
        return 'home-city';
    }
  };

  const handleSave = async () => {
    if (!validate()) {
      return;
    }

    try {
      setLoading(true);

      const staffData = {
        name: name.trim(),
        phone: phone.trim(),
        role,
        common_area_id: selectedCommonAreaId || null,
        notes: notes.trim() || null,
      };

      if (mode === 'edit' && staff) {
        await updateStaff(staff.id, staffData);
        Alert.alert('Success', 'Staff member updated successfully');
      } else {
        await addStaff(staffData);
        Alert.alert('Success', 'Staff member added successfully');
      }

      navigation.goBack();
    } catch (error) {
      console.error('❌ Error saving staff:', error);
      Alert.alert('Error', 'Failed to save staff member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.form}>
        <Input
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="Enter staff name"
          required
          error={errors.name}
          leftIcon="account"
        />

        <Input
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          placeholder="Enter 10-digit phone number"
          keyboardType="phone-pad"
          maxLength={10}
          required
          error={errors.phone}
          leftIcon="phone"
        />

        {/* Role Selector */}
        <View style={styles.selectorContainer}>
          <Text style={styles.selectorLabel}>
            Role <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.roleGrid}>
            {STAFF_ROLES.map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleButton,
                  role === r && styles.roleButtonSelected,
                ]}
                onPress={() => setRole(r)}
                activeOpacity={0.7}
              >
                <Icon
                  name={getRoleIcon(r)}
                  size={24}
                  color={role === r ? theme.colors.white : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.roleButtonText,
                    role === r && styles.roleButtonTextSelected,
                  ]}
                >
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Common Area Selector */}
        <View style={styles.selectorContainer}>
          <Text style={styles.selectorLabel}>Assigned Facility</Text>
          <View style={styles.facilityList}>
            <TouchableOpacity
              style={[
                styles.facilityButton,
                selectedCommonAreaId === undefined && styles.facilityButtonSelected,
              ]}
              onPress={() => setSelectedCommonAreaId(undefined)}
              activeOpacity={0.7}
            >
              <Icon
                name="close-circle-outline"
                size={20}
                color={selectedCommonAreaId === undefined ? theme.colors.white : theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.facilityButtonText,
                  selectedCommonAreaId === undefined && styles.facilityButtonTextSelected,
                ]}
              >
                None
              </Text>
            </TouchableOpacity>
            {commonAreas.map((area) => (
              <TouchableOpacity
                key={area.id}
                style={[
                  styles.facilityButton,
                  selectedCommonAreaId === area.id && styles.facilityButtonSelected,
                ]}
                onPress={() => setSelectedCommonAreaId(area.id)}
                activeOpacity={0.7}
              >
                <Icon
                  name={getCommonAreaIcon(area.type)}
                  size={20}
                  color={selectedCommonAreaId === area.id ? theme.colors.white : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.facilityButtonText,
                    selectedCommonAreaId === area.id && styles.facilityButtonTextSelected,
                  ]}
                >
                  {area.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Input
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Additional notes (optional)"
          multiline
          numberOfLines={4}
          leftIcon="note-text"
        />

        <Button
          title={mode === 'edit' ? 'Update Staff' : 'Add Staff'}
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          icon={mode === 'edit' ? 'check' : 'plus'}
          fullWidth
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: 120, // Extra padding to ensure button is above bottom navigation
  },
  form: {
    gap: theme.spacing.md,
  },
  selectorContainer: {
    marginBottom: theme.spacing.sm,
  },
  selectorLabel: {
    ...theme.textStyles.body,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    fontWeight: '500',
  },
  required: {
    color: theme.colors.error,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  roleButton: {
    flex: 1,
    minWidth: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
  },
  roleButtonSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  roleButtonText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  roleButtonTextSelected: {
    color: theme.colors.white,
  },
  facilityList: {
    gap: theme.spacing.xs,
  },
  facilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  facilityButtonSelected: {
    backgroundColor: theme.colors.info,
    borderColor: theme.colors.info,
  },
  facilityButtonText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  facilityButtonTextSelected: {
    color: theme.colors.white,
  },
});

export default AddStaffScreen;

