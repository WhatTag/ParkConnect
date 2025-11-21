/**
 * Resident Details Screen - View resident information and their vehicles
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
  ResidentDetailsScreenNavigationProp,
  ResidentDetailsScreenRouteProp,
} from '../navigation/types';
import { getResidentById, getVehiclesByResident } from '../services/database';
import type { Unit, Vehicle } from '../types';

export const ResidentDetailsScreen: React.FC = () => {
  const navigation = useNavigation<ResidentDetailsScreenNavigationProp>();
  const route = useRoute<ResidentDetailsScreenRouteProp>();
  const [resident, setResident] = useState<Unit | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResident();
  }, []);

  const loadResident = async () => {
    try {
      setLoading(true);

      // If resident object passed directly, use it
      if (route.params?.resident) {
        setResident(route.params.resident);
        const vehicleList = await getVehiclesByResident(route.params.resident.unit_number);
        setVehicles(vehicleList);
      }
      // Otherwise fetch by ID
      else if (route.params?.residentId) {
        const fetchedResident = await getResidentById(route.params.residentId);
        setResident(fetchedResident);
        if (fetchedResident) {
          const vehicleList = await getVehiclesByResident(fetchedResident.unit_number);
          setVehicles(vehicleList);
        }
      }
    } catch (error) {
      console.error('❌ Error loading resident:', error);
      Alert.alert('Error', 'Failed to load resident details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (resident) {
      navigation.navigate('AddResident', { resident, mode: 'edit' });
    }
  };

  const handleViewVehicles = () => {
    if (resident) {
      navigation.navigate('ResidentVehicles', {
        residentId: resident.id,
        unitNumber: resident.unit_number,
        residentName: resident.owner_name || undefined,
      });
    }
  };

  const handleVehiclePress = (vehicle: Vehicle) => {
    navigation.navigate('VehicleDetails', { vehicle });
  };

  if (loading || !resident) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.iconContainer}>
            <Icon name="home-account" size={48} color={theme.colors.primary} />
          </View>
          <Text style={styles.unitNumber}>{resident.unit_number}</Text>
          <Text style={styles.buildingInfo}>
            {resident.unit_type || 'Residential Unit'}
          </Text>
        </View>

        {/* Details Card */}
        <View style={styles.card}>
          <DetailRow icon="account" label="Resident Name" value={resident.owner_name || 'Not Set'} />
          <DetailRow icon="phone" label="Phone" value={resident.owner_phone || 'Not Set'} />
          <DetailRow
            icon={resident.is_occupied ? 'check-circle' : 'close-circle'}
            label="Status"
            value={resident.is_occupied ? 'Occupied' : 'Vacant'}
          />
        </View>

        {/* Contact Section */}
        {resident.owner_name && resident.owner_phone && (
          <View style={styles.contactSection}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <View style={styles.contactCard}>
              <View style={styles.contactHeader}>
                <Icon name="account" size={24} color={theme.colors.primary} />
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>Resident</Text>
                  <Text style={styles.contactName}>{resident.owner_name}</Text>
                  <Text style={styles.contactPhone}>{resident.owner_phone}</Text>
                </View>
              </View>
              <ContactOptionsRow
                name={resident.owner_name}
                phone={resident.owner_phone}
                message={`Hello ${resident.owner_name}, regarding your unit ${resident.unit_number} at Potlapally Residency...`}
              />
            </View>
          </View>
        )}

        {/* Vehicles Section */}
        <View style={styles.vehiclesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Vehicles ({vehicles.length})</Text>
            <TouchableOpacity onPress={handleViewVehicles}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {vehicles.length === 0 ? (
            <View style={styles.emptyVehicles}>
              <Icon name="car-off" size={48} color={theme.colors.textSecondary} />
              <Text style={styles.emptyText}>No vehicles registered</Text>
            </View>
          ) : (
            vehicles.slice(0, 3).map((vehicle) => (
              <TouchableOpacity
                key={vehicle.id}
                style={styles.vehicleItem}
                onPress={() => handleVehiclePress(vehicle)}
              >
                <Icon
                  name={vehicle.vehicle_type === '2W' ? 'motorbike' : 'car'}
                  size={24}
                  color={theme.colors.primary}
                />
                <View style={styles.vehicleInfo}>
                  <Text style={styles.vehicleNumber}>{vehicle.vehicle_number}</Text>
                  <Text style={styles.vehicleOwner}>{vehicle.owner_name}</Text>
                </View>
                <Icon name="chevron-right" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <View style={styles.actionRow}>
            <Button
              title="Edit"
              icon="pencil"
              onPress={handleEdit}
              variant="outlined"
              style={styles.halfButton}
            />
            <Button
              title="Vehicles"
              icon="car-multiple"
              onPress={handleViewVehicles}
              variant="outlined"
              style={styles.halfButton}
            />
          </View>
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
    <Icon name={icon} size={20} color={theme.colors.textSecondary} />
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl + 32,
  },
  headerCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  unitNumber: {
    ...theme.textStyles.h1,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  buildingInfo: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
  },
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  detailContent: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  detailLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    ...theme.textStyles.body,
    color: theme.colors.text,
    fontWeight: '500',
  },
  contactSection: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.textStyles.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  contactCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.sm,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  contactInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  contactLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  contactName: {
    ...theme.textStyles.h3,
    color: theme.colors.text,
    marginBottom: 2,
  },
  contactPhone: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
  },
  vehiclesSection: {
    marginBottom: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  viewAllText: {
    ...theme.textStyles.body,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  emptyVehicles: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  emptyText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
  },
  vehicleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  vehicleInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  vehicleNumber: {
    ...theme.textStyles.body,
    color: theme.colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  vehicleOwner: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  actions: {
    marginTop: theme.spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  halfButton: {
    flex: 1,
  },
});

export default ResidentDetailsScreen;

