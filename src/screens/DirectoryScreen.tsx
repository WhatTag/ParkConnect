/**
 * Directory Screen - List all vehicles with search and filter
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Input, VehicleCard } from '../components/common';
import type { DirectoryScreenNavigationProp } from '../navigation/types';
import { searchVehicles } from '../services/database';
import type { Vehicle, VehicleCategory, VehicleType } from '../types';

export const DirectoryScreen: React.FC = () => {
  const navigation = useNavigation<DirectoryScreenNavigationProp>();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VehicleCategory | null>(null);
  const [typeFilter, setTypeFilter] = useState<VehicleType | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadVehicles();
    }, [searchQuery, categoryFilter, typeFilter])
  );

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const results = await searchVehicles({
        query: searchQuery,
        category: categoryFilter,
        vehicleType: typeFilter,
      });
      setVehicles(results);
    } catch (error) {
      console.error('❌ Error loading vehicles:', error);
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

  const toggleCategoryFilter = (category: VehicleCategory) => {
    setCategoryFilter((prev) => (prev === category ? null : category));
  };

  const toggleTypeFilter = (type: VehicleType) => {
    setTypeFilter((prev) => (prev === type ? null : type));
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="car-off" size={64} color={theme.colors.textSecondary} />
      <Text style={styles.emptyText}>No vehicles found</Text>
      <Text style={styles.emptySubtext}>
        {searchQuery || categoryFilter || typeFilter
          ? 'Try adjusting your filters'
          : 'Add your first vehicle to get started'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by number, name, or apartment..."
          leftIcon="magnify"
        />
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FilterChip
          label="Residents"
          active={categoryFilter === 'Owner'}
          onPress={() => toggleCategoryFilter('Owner')}
          color={theme.colors.ownerColor}
        />
        <FilterChip
          label="Visitors"
          active={categoryFilter === 'Visitor'}
          onPress={() => toggleCategoryFilter('Visitor')}
          color={theme.colors.visitorColor}
        />
        <FilterChip
          label="2W"
          active={typeFilter === '2W'}
          onPress={() => toggleTypeFilter('2W')}
          color={theme.colors.twoWheelerColor}
        />
        <FilterChip
          label="4W"
          active={typeFilter === '4W'}
          onPress={() => toggleTypeFilter('4W')}
          color={theme.colors.fourWheelerColor}
        />
      </View>

      {/* Vehicle List */}
      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <VehicleCard vehicle={item} onPress={() => handleVehiclePress(item)} />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddVehicle', { mode: 'add' })}
      >
        <Icon name="plus" size={28} color={theme.colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const FilterChip: React.FC<{
  label: string;
  active: boolean;
  onPress: () => void;
  color: string;
}> = ({ label, active, onPress, color }) => (
  <TouchableOpacity
    style={[
      styles.filterChip,
      active && { backgroundColor: color, borderColor: color },
    ]}
    onPress={onPress}
  >
    <Text style={[styles.filterChipText, active && { color: theme.colors.white }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    padding: theme.spacing.md,
    paddingBottom: 0,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  filterChipText: {
    ...theme.textStyles.body2,
    fontWeight: '600',
  },
  listContent: {
    padding: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: 80, // Extra padding to ensure content is above FAB and navigation bar
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxxl,
  },
  emptyText: {
    ...theme.textStyles.h4,
    marginTop: theme.spacing.md,
  },
  emptySubtext: {
    ...theme.textStyles.body2,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.md,
    bottom: theme.spacing.xl + 16, // Elevated above navigation bar (16px extra clearance)
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
});

export default DirectoryScreen;

