/**
 * Property Layout Screen - Visual representation of Potlapally Residency layout
 * Shows all buildings/blocks with statistics
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import type { PropertyLayoutScreenNavigationProp } from '../navigation/types';
import { getBuildingStats, getAllCommonAreas, getStaffByCommonArea } from '../services/database';
import type { BuildingStats } from '../services/database';
import type { CommonArea } from '../types';

interface CommonAreaWithStats extends CommonArea {
  staffCount: number;
  vehicleCount: number;
}

export const PropertyLayoutScreen: React.FC = () => {
  const navigation = useNavigation<PropertyLayoutScreenNavigationProp>();
  const [buildings, setBuildings] = useState<BuildingStats[]>([]);
  const [commonAreas, setCommonAreas] = useState<CommonAreaWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const [stats, areas] = await Promise.all([
        getBuildingStats(),
        getAllCommonAreas(),
      ]);

      setBuildings(stats);

      // Get staff count for each common area
      const areasWithStats = await Promise.all(
        areas.map(async (area) => {
          const staff = await getStaffByCommonArea(area.id);
          const vehicleCount = staff.reduce((sum, s) => sum + (s.vehicle_count || 0), 0);
          return {
            ...area,
            staffCount: staff.length,
            vehicleCount,
          };
        })
      );

      setCommonAreas(areasWithStats);
    } catch (error) {
      console.error('❌ Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleBuildingPress = (buildingStats: BuildingStats) => {
    navigation.navigate('BlockDetails', {
      buildingId: buildingStats.building.id,
      buildingName: buildingStats.building.name,
      buildingType: buildingStats.building.type,
    });
  };

  const renderBuildingCard = (buildingStats: BuildingStats) => {
    const { building, totalUnits, occupiedUnits, vacantUnits, occupancyRate } = buildingStats;
    const isVilla = building.type === 'Villa';
    
    return (
      <TouchableOpacity
        key={building.id}
        style={styles.buildingCard}
        onPress={() => handleBuildingPress(buildingStats)}
        activeOpacity={0.7}
      >
        <View style={styles.buildingHeader}>
          <View style={[
            styles.buildingIcon,
            { backgroundColor: isVilla ? theme.colors.success + '20' : theme.colors.primary + '20' }
          ]}>
            <Icon
              name={isVilla ? 'home-variant' : 'office-building'}
              size={40}
              color={isVilla ? theme.colors.success : theme.colors.primary}
            />
          </View>
          <View style={styles.buildingInfo}>
            <Text style={styles.buildingName}>{building.name}</Text>
            <Text style={styles.buildingType}>{building.type}</Text>
          </View>
          <Icon name="chevron-right" size={28} color={theme.colors.textSecondary} />
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Icon name="home-group" size={20} color={theme.colors.primary} />
            <Text style={styles.statValue}>{totalUnits}</Text>
            <Text style={styles.statLabel}>Total Units</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Icon name="account-check" size={20} color={theme.colors.success} />
            <Text style={styles.statValue}>{occupiedUnits}</Text>
            <Text style={styles.statLabel}>Occupied</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Icon name="home-outline" size={20} color={theme.colors.textSecondary} />
            <Text style={styles.statValue}>{vacantUnits}</Text>
            <Text style={styles.statLabel}>Vacant</Text>
          </View>
        </View>

        {/* Occupancy Bar */}
        <View style={styles.occupancyContainer}>
          <Text style={styles.occupancyLabel}>
            Occupancy: {occupancyRate.toFixed(0)}%
          </Text>
          <View style={styles.occupancyBar}>
            <View
              style={[
                styles.occupancyFill,
                {
                  width: `${occupancyRate}%`,
                  backgroundColor: occupancyRate > 80 ? theme.colors.success :
                                   occupancyRate > 50 ? theme.colors.warning :
                                   theme.colors.error
                }
              ]}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const handleCommonAreaPress = (area: CommonAreaWithStats) => {
    // Navigate to staff list for this common area
    navigation.navigate('StaffList', {
      commonAreaId: area.id,
      commonAreaName: area.name,
    });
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

  const renderCommonAreaCard = (area: CommonAreaWithStats) => {
    return (
      <TouchableOpacity
        key={area.id}
        style={[styles.buildingCard, styles.commonAreaCard]}
        onPress={() => handleCommonAreaPress(area)}
        activeOpacity={0.7}
      >
        <View style={styles.buildingHeader}>
          <View style={[
            styles.buildingIcon,
            { backgroundColor: theme.colors.info + '20' }
          ]}>
            <Icon
              name={getCommonAreaIcon(area.type)}
              size={40}
              color={theme.colors.info}
            />
          </View>
          <View style={styles.buildingInfo}>
            <Text style={styles.buildingName}>{area.name}</Text>
            <Text style={styles.buildingType}>Common Area</Text>
          </View>
          <Icon name="chevron-right" size={28} color={theme.colors.textSecondary} />
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Icon name="account-hard-hat" size={20} color={theme.colors.info} />
            <Text style={styles.statValue}>{area.staffCount}</Text>
            <Text style={styles.statLabel}>Staff</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Icon name="car" size={20} color={theme.colors.primary} />
            <Text style={styles.statValue}>{area.vehicleCount}</Text>
            <Text style={styles.statLabel}>Vehicles</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <Text style={styles.title}>Potlapally Residency</Text>
        <Text style={styles.subtitle}>Property Layout & Management</Text>

        {/* Residential Buildings Section */}
        <Text style={styles.sectionTitle}>Residential Buildings</Text>
        {buildings.map(renderBuildingCard)}

        {/* Common Areas Section */}
        {commonAreas.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Common Areas & Facilities</Text>
            {commonAreas.map(renderCommonAreaCard)}
          </>
        )}
      </ScrollView>
    </View>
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
    paddingBottom: theme.spacing.xxxl,
  },
  title: {
    ...theme.textStyles.h1,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.md,
    fontWeight: '600',
  },
  buildingCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  commonAreaCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
  },
  buildingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  buildingIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  buildingInfo: {
    flex: 1,
  },
  buildingName: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  buildingType: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.border,
  },
  statValue: {
    ...theme.textStyles.h2,
    color: theme.colors.text,
    marginTop: theme.spacing.xs,
    marginBottom: 2,
  },
  statLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  occupancyContainer: {
    marginTop: theme.spacing.xs,
  },
  occupancyLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  occupancyBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  occupancyFill: {
    height: '100%',
    borderRadius: 4,
  },
});

export default PropertyLayoutScreen;

