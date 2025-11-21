/**
 * Staff List Screen - Display all staff members or staff for a specific common area
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FAB } from 'react-native-paper';
import { theme } from '../theme';
import type {
  StaffListScreenNavigationProp,
  StaffListScreenRouteProp,
} from '../navigation/types';
import { getAllStaff, getStaffByCommonArea, searchStaff } from '../services/database';
import type { StaffWithDetails } from '../services/database';

export const StaffListScreen: React.FC = () => {
  const navigation = useNavigation<StaffListScreenNavigationProp>();
  const route = useRoute<StaffListScreenRouteProp>();
  const { commonAreaId, commonAreaName } = route.params || {};

  const [staff, setStaff] = useState<StaffWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadStaff();
    }, [commonAreaId])
  );

  const loadStaff = async () => {
    try {
      setLoading(true);
      let staffData: StaffWithDetails[];
      
      if (commonAreaId) {
        staffData = await getStaffByCommonArea(commonAreaId);
      } else {
        staffData = await getAllStaff();
      }
      
      setStaff(staffData);
    } catch (error) {
      console.error('❌ Error loading staff:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadStaff();
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    
    if (query.trim() === '') {
      loadStaff();
      return;
    }
    
    try {
      const results = await searchStaff(query);
      
      // Filter by common area if specified
      if (commonAreaId) {
        setStaff(results.filter(s => s.common_area_id === commonAreaId));
      } else {
        setStaff(results);
      }
    } catch (error) {
      console.error('❌ Error searching staff:', error);
    }
  };

  const handleStaffPress = (staffMember: StaffWithDetails) => {
    navigation.navigate('StaffDetails', {
      staffId: staffMember.id,
    });
  };

  const handleAddStaff = () => {
    navigation.navigate('AddStaff', {
      mode: 'add',
      commonAreaId,
    });
  };

  const getRoleIcon = (role: string): string => {
    switch (role) {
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

  const getRoleColor = (role: string): string => {
    switch (role) {
      case 'Security':
        return theme.colors.error;
      case 'Maintenance':
        return theme.colors.warning;
      case 'Housekeeping':
        return theme.colors.success;
      default:
        return theme.colors.info;
    }
  };

  const renderStaffItem = ({ item }: { item: StaffWithDetails }) => (
    <TouchableOpacity
      style={styles.staffCard}
      onPress={() => handleStaffPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.staffHeader}>
        <View style={[
          styles.staffIcon,
          { backgroundColor: getRoleColor(item.role) + '20' }
        ]}>
          <Icon
            name={getRoleIcon(item.role)}
            size={28}
            color={getRoleColor(item.role)}
          />
        </View>
        <View style={styles.staffInfo}>
          <Text style={styles.staffName}>{item.name}</Text>
          <Text style={styles.staffRole}>{item.role}</Text>
          {item.common_area_name && (
            <Text style={styles.staffLocation}>📍 {item.common_area_name}</Text>
          )}
        </View>
        <View style={styles.staffMeta}>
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
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="magnify" size={20} color={theme.colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search staff by name, phone, or role..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor={theme.colors.textSecondary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Icon name="close-circle" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Staff List */}
      <FlatList
        data={staff}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderStaffItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="account-off" size={64} color={theme.colors.textSecondary} />
            <Text style={styles.emptyText}>No staff members found</Text>
            <Text style={styles.emptySubtext}>
              {commonAreaName ? `No staff assigned to ${commonAreaName}` : 'Add staff members to get started'}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={handleAddStaff}
        color={theme.colors.white}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  searchIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...theme.textStyles.body,
    color: theme.colors.text,
    paddingVertical: theme.spacing.xs,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  staffCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  staffHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  staffIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  staffInfo: {
    flex: 1,
  },
  staffName: {
    ...theme.textStyles.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  staffRole: {
    ...theme.textStyles.body,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  staffLocation: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  staffMeta: {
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
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
  },
});

export default StaffListScreen;

