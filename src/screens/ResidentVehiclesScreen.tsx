/**
 * Resident Vehicles Screen - Display all vehicles belonging to a specific resident
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import type {
  ResidentVehiclesScreenNavigationProp,
  ResidentVehiclesScreenRouteProp,
} from '../navigation/types';
import { getVehiclesByResident, deleteVehicle } from '../services/database';
import type { Vehicle } from '../types';

export const ResidentVehiclesScreen: React.FC = () => {
  const navigation = useNavigation<ResidentVehiclesScreenNavigationProp>();
  const route = useRoute<ResidentVehiclesScreenRouteProp>();
  const { unitNumber, residentName } = route.params;

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadVehicles();
    }, [unitNumber])
  );

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const vehicleList = await getVehiclesByResident(unitNumber);
      setVehicles(vehicleList);
    } catch (error) {
      console.error('❌ Error loading vehicles:', error);
      Alert.alert('Error', 'Failed to load vehicles');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadVehicles();
  };

  const handleVehiclePress = (vehicle: Vehicle) => {
    navigation.navigate('VehicleDetails', { vehicle });
  };

  const handleAddVehicle = () => {
    // Navigate to AddVehicle screen with pre-filled apartment number
    navigation.navigate('AddVehicle', {
      mode: 'add',
      // We'll need to modify AddVehicleScreen to accept pre-filled data
    });
  };

  const handleDeleteVehicle = (vehicle: Vehicle) => {
    Alert.alert(
      'Delete Vehicle',
      `Are you sure you want to delete ${vehicle.vehicle_number}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteVehicle(vehicle.id);
              Alert.alert('Success', 'Vehicle deleted successfully');
              loadVehicles();
            } catch (error) {
              console.error('❌ Error deleting vehicle:', error);
              Alert.alert('Error', 'Failed to delete vehicle');
            }
          },
        },
      ]
    );
  };

  const renderVehicle = ({ item }: { item: Vehicle }) => (
    <TouchableOpacity
      style={styles.vehicleCard}
      onPress={() => handleVehiclePress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.vehicleIcon}>
        <Icon
          name={item.vehicle_type === '2W' ? 'motorbike' : 'car'}
          size={32}
          color={theme.colors.primary}
        />
      </View>
      <View style={styles.vehicleInfo}>
        <Text style={styles.vehicleNumber}>{item.vehicle_number}</Text>
        <Text style={styles.ownerName}>{item.owner_name}</Text>
        <Text style={styles.phone}>{item.phone}</Text>
      </View>
      <View style={styles.vehicleMeta}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.vehicle_type}</Text>
        </View>
        <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="car-off" size={64} color={theme.colors.textSecondary} />
      <Text style={styles.emptyText}>No vehicles registered</Text>
      <Text style={styles.emptySubtext}>
        Add vehicles for {residentName || unitNumber}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{unitNumber}</Text>
        {residentName && <Text style={styles.headerSubtitle}>{residentName}</Text>}
        <Text style={styles.vehicleCount}>
          {vehicles.length} {vehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
        </Text>
      </View>

      {/* Vehicle List */}
      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderVehicle}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />

      {/* Add Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAddVehicle}>
        <Icon name="plus" size={28} color={theme.colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  vehicleCount: {
    ...theme.textStyles.caption,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  vehicleIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleNumber: {
    ...theme.textStyles.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  ownerName: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  phone: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  vehicleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  typeBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
  },
  typeText: {
    ...theme.textStyles.caption,
    color: theme.colors.white,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxxl,
  },
  emptyText: {
    ...theme.textStyles.h3,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  emptySubtext: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
});

export default ResidentVehiclesScreen;

