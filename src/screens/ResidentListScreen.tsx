/**
 * Resident List Screen - Display all residents/apartment owners
 */

import React, { useState } from 'react';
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
import { Input } from '../components/common';
import type { ResidentListScreenNavigationProp } from '../navigation/types';
import { getAllResidents, searchResidents, getResidentVehicleCount } from '../services/database';
import type { Unit } from '../types';

interface ResidentWithVehicleCount extends Unit {
  vehicleCount?: number;
}

export const ResidentListScreen: React.FC = () => {
  const navigation = useNavigation<ResidentListScreenNavigationProp>();
  const [residents, setResidents] = useState<ResidentWithVehicleCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadResidents();
    }, [searchQuery])
  );

  const loadResidents = async () => {
    try {
      setLoading(true);
      const results = searchQuery.trim()
        ? await searchResidents(searchQuery)
        : await getAllResidents();
      
      // Load vehicle counts for each resident
      const residentsWithCounts = await Promise.all(
        results.map(async (resident) => {
          const vehicleCount = await getResidentVehicleCount(resident.unit_number);
          return { ...resident, vehicleCount };
        })
      );
      
      setResidents(residentsWithCounts);
    } catch (error) {
      console.error('❌ Error loading residents:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadResidents();
  };

  const handleResidentPress = (resident: Unit) => {
    navigation.navigate('ResidentDetails', { residentId: resident.id, resident });
  };

  const renderResident = ({ item }: { item: ResidentWithVehicleCount }) => (
    <TouchableOpacity
      style={styles.residentCard}
      onPress={() => handleResidentPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.residentIcon}>
        <Icon name="home-account" size={32} color={theme.colors.primary} />
      </View>
      <View style={styles.residentInfo}>
        <Text style={styles.unitNumber}>{item.unit_number}</Text>
        <Text style={styles.ownerName}>{item.owner_name || 'No Resident'}</Text>
        {item.owner_phone && (
          <Text style={styles.phone}>{item.owner_phone}</Text>
        )}
      </View>
      <View style={styles.residentMeta}>
        {item.vehicleCount !== undefined && (
          <View style={styles.vehicleBadge}>
            <Icon name="car" size={16} color={theme.colors.white} />
            <Text style={styles.vehicleCount}>{item.vehicleCount}</Text>
          </View>
        )}
        <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="home-search" size={64} color={theme.colors.textSecondary} />
      <Text style={styles.emptyText}>
        {searchQuery ? 'No residents found' : 'No residents registered'}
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
          placeholder="Search by unit number or name..."
          leftIcon="magnify"
          clearButton
          onClear={() => setSearchQuery('')}
        />
      </View>

      {/* Resident List */}
      <FlatList
        data={residents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderResident}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddResident', { mode: 'add' })}
      >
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
  searchContainer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  residentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  residentIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  residentInfo: {
    flex: 1,
  },
  unitNumber: {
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
  residentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  vehicleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
    gap: 4,
  },
  vehicleCount: {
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
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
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

export default ResidentListScreen;

