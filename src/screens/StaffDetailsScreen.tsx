/**
 * Staff Details Screen - Display staff member information and vehicles
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Button } from '../components/common';
import { ContactOptionsRow } from '../components/ContactOptionsRow';
import type {
  StaffDetailsScreenNavigationProp,
  StaffDetailsScreenRouteProp,
} from '../navigation/types';
import { getStaffById, deleteStaff } from '../services/database';
import type { StaffWithDetails } from '../services/database';

export const StaffDetailsScreen: React.FC = () => {
  const navigation = useNavigation<StaffDetailsScreenNavigationProp>();
  const route = useRoute<StaffDetailsScreenRouteProp>();
  const { staffId } = route.params;

  const [staff, setStaff] = useState<StaffWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadStaff();
    }, [staffId])
  );

  const loadStaff = async () => {
    try {
      setLoading(true);
      const staffData = await getStaffById(staffId);
      setStaff(staffData);
    } catch (error) {
      console.error('❌ Error loading staff:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigation.navigate('AddStaff', {
      staff,
      mode: 'edit',
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Staff Member',
      `Are you sure you want to delete ${staff?.name}? This will also delete all associated vehicles.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteStaff(staffId);
              navigation.goBack();
            } catch (error) {
              console.error('❌ Error deleting staff:', error);
              Alert.alert('Error', 'Failed to delete staff member');
            }
          },
        },
      ]
    );
  };

  if (loading || !staff) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Staff Info Card */}
      <View style={styles.card}>
        <View style={styles.header}>
          <Icon name="account-hard-hat" size={48} color={theme.colors.primary} />
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{staff.name}</Text>
            <Text style={styles.role}>{staff.role}</Text>
            {staff.common_area_name && (
              <Text style={styles.location}>📍 {staff.common_area_name}</Text>
            )}
          </View>
        </View>

        {/* Contact Options */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <ContactOptionsRow name={staff.name} phone={staff.phone} />
        </View>

        {/* Notes */}
        {staff.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{staff.notes}</Text>
          </View>
        )}

        {/* Vehicle Count */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Icon name="car" size={24} color={theme.colors.primary} />
            <Text style={styles.statValue}>{staff.vehicle_count || 0}</Text>
            <Text style={styles.statLabel}>Vehicles</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title="Edit Staff"
          onPress={handleEdit}
          icon="pencil"
          variant="primary"
          fullWidth
        />
        <Button
          title="Delete Staff"
          onPress={handleDelete}
          icon="delete"
          variant="outlined"
          fullWidth
          style={styles.deleteButton}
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
    paddingBottom: theme.spacing.xxxl,
  },
  loadingText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.xxxl,
  },
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
    marginBottom: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerInfo: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  name: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  role: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  location: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  contactSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.textStyles.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  notesSection: {
    marginBottom: theme.spacing.lg,
  },
  notesText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginTop: theme.spacing.xs,
  },
  statLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  actions: {
    gap: theme.spacing.md,
  },
  deleteButton: {
    borderColor: theme.colors.error,
  },
});

export default StaffDetailsScreen;

