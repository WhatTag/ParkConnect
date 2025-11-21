/**
 * Vehicle Details Screen - Display full vehicle information
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Button } from '../components/common';
import { ContactOptionsRow } from '../components/ContactOptionsRow';
import type {
  VehicleDetailsScreenNavigationProp,
  VehicleDetailsScreenRouteProp,
} from '../navigation/types';
import { getVehicleById, deleteVehicle, getVisitorWithContactById } from '../services/database';
import type { Vehicle, VisitorWithContact } from '../types';
import { useModeContext } from '../context/ModeContext';
import { canEditVehicle, canDeleteVehicle } from '../services/permissionService';

export const VehicleDetailsScreen: React.FC = () => {
  const navigation = useNavigation<VehicleDetailsScreenNavigationProp>();
  const route = useRoute<VehicleDetailsScreenRouteProp>();
  const { currentMode } = useModeContext();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [visitorContact, setVisitorContact] = useState<VisitorWithContact | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVehicle();
  }, []);

  const loadVehicle = async () => {
    try {
      setLoading(true);

      // If vehicle object passed directly, use it
      if (route.params?.vehicle) {
        setVehicle(route.params.vehicle);

        // If it's a visitor, load contact information
        if (route.params.vehicle.category === 'Visitor') {
          const contactInfo = await getVisitorWithContactById(route.params.vehicle.id);
          setVisitorContact(contactInfo);
        }
      }
      // Otherwise fetch by ID
      else if (route.params?.vehicleId) {
        const fetchedVehicle = await getVehicleById(route.params.vehicleId);
        setVehicle(fetchedVehicle);

        // If it's a visitor, load contact information
        if (fetchedVehicle?.category === 'Visitor') {
          const contactInfo = await getVisitorWithContactById(route.params.vehicleId);
          setVisitorContact(contactInfo);
        }
      }
    } catch (error) {
      console.error('❌ Error loading vehicle:', error);
      Alert.alert('Error', 'Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (vehicle) {
      navigation.navigate('AddVehicle', { vehicle, mode: 'edit' });
    }
  };

  const handleDelete = () => {
    if (!vehicle) return;

    // Build detailed confirmation message
    const vehicleInfo = `Vehicle: ${vehicle.vehicle_number}\nVisitor: ${vehicle.owner_name || 'Unknown'}`;
    const warningMessage = `${vehicleInfo}\n\n⚠️ This action cannot be undone.\n\nAll visit records for this vehicle will also be deleted.`;

    Alert.alert(
      'Delete Visitor Vehicle',
      warningMessage,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (vehicle?.id) {
                await deleteVehicle(vehicle.id);
                Alert.alert('Success', 'Visitor vehicle deleted successfully');
                navigation.goBack();
              }
            } catch (error) {
              console.error('❌ Error deleting vehicle:', error);
              Alert.alert('Error', 'Failed to delete vehicle. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="alert-circle" size={64} color={theme.colors.error} />
        <Text style={styles.errorText}>Vehicle not found</Text>
      </View>
    );
  }

  const getCategoryColor = () =>
    vehicle.category === 'Owner' ? theme.colors.ownerColor : theme.colors.visitorColor;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Vehicle Number Header */}
        <View style={styles.header}>
          <Icon
            name={vehicle.vehicle_type === '2W' ? 'motorbike' : 'car'}
            size={48}
            color={getCategoryColor()}
          />
          <Text style={styles.vehicleNumber}>{vehicle.vehicle_number}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor() }]}>
            <Text style={styles.categoryText}>{vehicle.category}</Text>
          </View>
        </View>

        {/* Details Card */}
        <View style={styles.card}>
          <DetailRow icon="account" label="Vehicle Owner" value={vehicle.owner_name} />
          <DetailRow icon="phone" label="Phone" value={vehicle.phone} />
          <DetailRow icon="home" label="Apartment" value={vehicle.apartment_number} />
          <DetailRow
            icon={vehicle.vehicle_type === '2W' ? 'motorbike' : 'car'}
            label="Vehicle Type"
            value={vehicle.vehicle_type === '2W' ? '2 Wheeler' : '4 Wheeler'}
          />
          {vehicle.notes && <DetailRow icon="note-text" label="Notes" value={vehicle.notes} />}
        </View>

        {/* Contact Section */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Contact Information</Text>

          {/* Resident/Visitor Contact */}
          <View style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <Icon
                name={vehicle.category === 'Visitor' ? 'account-clock' : 'account'}
                size={24}
                color={theme.colors.primary}
              />
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>
                  {vehicle.category === 'Visitor' ? 'Visitor' : 'Resident'}
                </Text>
                <Text style={styles.contactName}>{vehicle.owner_name}</Text>
                <Text style={styles.contactPhone}>{vehicle.phone}</Text>
              </View>
            </View>
            <ContactOptionsRow
              name={vehicle.owner_name}
              phone={vehicle.phone}
              message={`Hello ${vehicle.owner_name}, regarding your vehicle ${vehicle.vehicle_number} parked at Potlapally Residency...`}
            />
          </View>

          {/* Unit Resident Contact - For Visitors Only */}
          {vehicle.category === 'Visitor' && visitorContact?.unit_owner_name && visitorContact?.unit_owner_phone && (
            <View style={styles.contactCard}>
              <View style={styles.contactHeader}>
                <Icon name="home-account" size={24} color={theme.colors.secondary} />
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>
                    Apartment Resident ({visitorContact.unit_number || vehicle.apartment_number})
                  </Text>
                  <Text style={styles.contactName}>{visitorContact.unit_owner_name}</Text>
                  <Text style={styles.contactPhone}>{visitorContact.unit_owner_phone}</Text>
                </View>
              </View>
              <ContactOptionsRow
                name={visitorContact.unit_owner_name}
                phone={visitorContact.unit_owner_phone}
                message={`Hello ${visitorContact.unit_owner_name}, regarding a visitor vehicle ${vehicle.vehicle_number} at your unit ${visitorContact.unit_number || vehicle.apartment_number}...`}
              />
            </View>
          )}
        </View>

        {/* Action Buttons - RBAC Controlled */}
        <View style={styles.actions}>
          {(() => {
            // Check permissions based on role
            const canEdit = canEditVehicle(currentMode, vehicle.apartment_number);
            const canDelete = canDeleteVehicle(currentMode, vehicle.category);

            // If user has no permissions, don't show any buttons
            if (!canEdit && !canDelete) {
              return null;
            }

            // If user can both edit and delete (e.g., Admin with Visitor vehicle)
            if (canEdit && canDelete) {
              return (
                <View style={styles.actionRow}>
                  <Button
                    title="Edit"
                    icon="pencil"
                    onPress={handleEdit}
                    variant="outlined"
                    style={styles.halfButton}
                  />
                  <Button
                    title="Delete"
                    icon="delete"
                    onPress={handleDelete}
                    variant="outlined"
                    style={[styles.halfButton, { borderColor: theme.colors.error }]}
                  />
                </View>
              );
            }

            // If user can only delete (e.g., Security with Visitor vehicle)
            if (canDelete && !canEdit) {
              return (
                <Button
                  title="Delete Visitor"
                  icon="delete"
                  onPress={handleDelete}
                  variant="outlined"
                  style={{ borderColor: theme.colors.error }}
                />
              );
            }

            // If user can only edit (e.g., Admin/Resident with Owner vehicle)
            if (canEdit && !canDelete) {
              return (
                <Button
                  title="Edit"
                  icon="pencil"
                  onPress={handleEdit}
                  variant="outlined"
                />
              );
            }

            return null;
          })()}
        </View>
      </ScrollView>
    </View>
  );
};

const DetailRow: React.FC<{ icon: string; label: string; value: string }> = ({
  icon,
  label,
  value,
}) => (
  <View style={styles.detailRow}>
    <Icon name={icon} size={24} color={theme.colors.textSecondary} />
    <View style={styles.detailContent}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...theme.textStyles.body1,
    marginTop: theme.spacing.md,
  },
  errorText: {
    ...theme.textStyles.h4,
    color: theme.colors.error,
    marginTop: theme.spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl + 16, // Extra padding to ensure content is above navigation bar
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  vehicleNumber: {
    ...theme.textStyles.h2,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  categoryText: {
    ...theme.textStyles.body2,
    color: theme.colors.white,
    fontWeight: '600',
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  detailContent: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  detailLabel: {
    ...theme.textStyles.caption,
    marginBottom: theme.spacing.xs,
  },
  detailValue: {
    ...theme.textStyles.body1,
  },
  contactSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.textStyles.subtitle1,
    marginBottom: theme.spacing.md,
    fontWeight: '600',
  },
  contactCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  contactInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  contactLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  contactName: {
    ...theme.textStyles.subtitle2,
    fontWeight: '600',
    marginBottom: 2,
  },
  contactPhone: {
    ...theme.textStyles.body2,
    color: theme.colors.textSecondary,
  },
  actions: {
    gap: theme.spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  halfButton: {
    flex: 1,
  },
});

export default VehicleDetailsScreen;

