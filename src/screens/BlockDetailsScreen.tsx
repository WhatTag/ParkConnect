/**
 * Block Details Screen - Display all units within a selected building/block
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import type {
  BlockDetailsScreenNavigationProp,
  BlockDetailsScreenRouteProp,
} from '../navigation/types';
import { getUnitsWithDetails, getFloorsByBuilding } from '../services/database';
import type { UnitWithDetails } from '../services/database';
import type { Floor } from '../types';

export const BlockDetailsScreen: React.FC = () => {
  const navigation = useNavigation<BlockDetailsScreenNavigationProp>();
  const route = useRoute<BlockDetailsScreenRouteProp>();
  const { buildingId, buildingName, buildingType } = route.params;

  const [units, setUnits] = useState<UnitWithDetails[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [buildingId])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const [unitsData, floorsData] = await Promise.all([
        getUnitsWithDetails(buildingId),
        buildingType === 'Apartment' ? getFloorsByBuilding(buildingId) : Promise.resolve([]),
      ]);
      
      setUnits(unitsData);
      setFloors(floorsData);
      
      // Auto-select first floor for apartments
      if (floorsData.length > 0 && selectedFloor === null) {
        setSelectedFloor(floorsData[0].id);
      }
    } catch (error) {
      console.error('❌ Error loading units:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleUnitPress = (unit: UnitWithDetails) => {
    if (unit.is_occupied && unit.owner_name) {
      // Navigate to ResidentDetailsScreen
      navigation.navigate('ResidentDetails', {
        residentId: unit.id,
        resident: unit,
      });
    } else {
      // Navigate to AddResidentScreen to add resident with pre-filled unit number
      navigation.navigate('AddResident', {
        mode: 'add',
        resident: unit,
        unitNumber: unit.unit_number, // Pass unit number for pre-filling
      });
    }
  };

  const getFilteredUnits = () => {
    if (buildingType === 'Villa') {
      return units;
    }
    
    if (selectedFloor === null) {
      return units;
    }
    
    return units.filter(unit => unit.floor_id === selectedFloor);
  };

  const renderFloorSelector = () => {
    if (buildingType !== 'Apartment' || floors.length === 0) {
      return null;
    }

    return (
      <View style={styles.floorSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {floors.map(floor => (
            <TouchableOpacity
              key={floor.id}
              style={[
                styles.floorButton,
                selectedFloor === floor.id && styles.floorButtonActive
              ]}
              onPress={() => setSelectedFloor(floor.id)}
            >
              <Text style={[
                styles.floorButtonText,
                selectedFloor === floor.id && styles.floorButtonTextActive
              ]}>
                {floor.floor_name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderVillaUnit = ({ item }: { item: UnitWithDetails }) => (
    <TouchableOpacity
      style={[
        styles.villaCard,
        !item.is_occupied && styles.villaCardVacant
      ]}
      onPress={() => handleUnitPress(item)}
      activeOpacity={0.7}
    >
      <View style={[
        styles.villaIconContainer,
        { backgroundColor: item.is_occupied ? theme.colors.success + '20' : theme.colors.gray200 }
      ]}>
        <Icon
          name={item.is_occupied ? 'home-variant' : 'home-variant-outline'}
          size={32}
          color={item.is_occupied ? theme.colors.success : theme.colors.textSecondary}
        />
      </View>
      <Text style={styles.villaNumber}>{item.unit_number}</Text>
      {item.vehicle_count > 0 && (
        <View style={styles.villaVehicleBadge}>
          <Icon name="car" size={12} color={theme.colors.white} />
          <Text style={styles.villaVehicleCount}>{item.vehicle_count}</Text>
        </View>
      )}
      {item.is_occupied && (
        <View style={styles.villaOccupiedDot} />
      )}
    </TouchableOpacity>
  );

  const renderApartmentUnit = ({ item }: { item: UnitWithDetails }) => (
    <TouchableOpacity
      style={[
        styles.unitCard,
        !item.is_occupied && styles.unitCardVacant
      ]}
      onPress={() => handleUnitPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.unitHeader}>
        <View style={[
          styles.unitIcon,
          { backgroundColor: item.is_occupied ? theme.colors.success + '20' : theme.colors.gray200 }
        ]}>
          <Icon
            name={item.is_occupied ? 'home-account' : 'home-outline'}
            size={28}
            color={item.is_occupied ? theme.colors.success : theme.colors.textSecondary}
          />
        </View>
        <View style={styles.unitInfo}>
          <Text style={styles.unitNumber}>{item.unit_number}</Text>
          {item.owner_name ? (
            <Text style={styles.ownerName}>{item.owner_name}</Text>
          ) : (
            <Text style={styles.vacantText}>Vacant</Text>
          )}
        </View>
        <View style={styles.unitMeta}>
          {item.vehicle_count > 0 && (
            <View style={styles.vehicleBadge}>
              <Icon name="car" size={14} color={theme.colors.white} />
              <Text style={styles.vehicleCount}>{item.vehicle_count}</Text>
            </View>
          )}
          <Icon name="chevron-right" size={20} color={theme.colors.textSecondary} />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {renderFloorSelector()}

      <FlatList
        data={getFilteredUnits()}
        keyExtractor={(item) => item.id.toString()}
        renderItem={buildingType === 'Villa' ? renderVillaUnit : renderApartmentUnit}
        contentContainerStyle={buildingType === 'Villa' ? styles.villaListContent : styles.listContent}
        numColumns={buildingType === 'Villa' ? 3 : 1}
        key={buildingType === 'Villa' ? 'villa-grid' : 'apartment-list'}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  floorSelector: {
    backgroundColor: theme.colors.white,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  floorButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    marginHorizontal: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  floorButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  floorButtonText: {
    ...theme.textStyles.body,
    color: theme.colors.text,
    fontWeight: '500',
  },
  floorButtonTextActive: {
    color: theme.colors.white,
    fontWeight: '600',
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  villaListContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  villaCard: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    margin: theme.spacing.xs,
    padding: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
    borderWidth: 2,
    borderColor: theme.colors.success,
    position: 'relative',
  },
  villaCardVacant: {
    borderColor: theme.colors.gray300,
  },
  villaIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  villaNumber: {
    ...theme.textStyles.body,
    color: theme.colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  villaVehicleBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    gap: 2,
  },
  villaVehicleCount: {
    ...theme.textStyles.caption,
    fontSize: 10,
    color: theme.colors.white,
    fontWeight: '600',
  },
  villaOccupiedDot: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.success,
  },
  unitCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  unitCardVacant: {
    borderLeftColor: theme.colors.gray300,
  },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unitIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  unitInfo: {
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
  },
  vacantText: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  unitMeta: {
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
});

export default BlockDetailsScreen;

