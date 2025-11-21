/**
 * Alerts Screen
 * Shows all visitor alerts
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { AlertListItem } from '../components/AlertListItem';
import { EmptyState } from '../components/common/EmptyState';
import { getAllAlerts } from '../services/visitorAlertService';
import type { VisitorAlert } from '../types/alerts';
import type { AlertsScreenNavigationProp } from '../navigation/types';

export const AlertsScreen: React.FC = () => {
  const navigation = useNavigation<AlertsScreenNavigationProp>();
  const [alerts, setAlerts] = useState<VisitorAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'overstay' | 'frequent' | 'late_night'>('all');

  useFocusEffect(
    React.useCallback(() => {
      loadAlerts();
    }, [])
  );

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const allAlerts = await getAllAlerts();
      setAlerts(allAlerts);
    } catch (error) {
      console.error('❌ Error loading alerts:', error);
      Alert.alert('Error', 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const handleAlertPress = (alert: VisitorAlert) => {
    navigation.navigate('VehicleDetails', {
      vehicleId: alert.vehicle.id,
    });
  };

  const filteredAlerts = filter === 'all'
    ? alerts
    : alerts.filter(a => a.type === filter);

  const renderFilterChip = (
    label: string,
    value: 'all' | 'overstay' | 'frequent' | 'late_night',
    count: number
  ) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        filter === value && styles.filterChipActive,
      ]}
      onPress={() => setFilter(value)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.filterChipText,
          filter === value && styles.filterChipTextActive,
        ]}
      >
        {label} ({count})
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        {renderFilterChip('All', 'all', alerts.length)}
        {renderFilterChip(
          'Overstay',
          'overstay',
          alerts.filter(a => a.type === 'overstay').length
        )}
        {renderFilterChip(
          'Frequent',
          'frequent',
          alerts.filter(a => a.type === 'frequent').length
        )}
        {renderFilterChip(
          'Late Night',
          'late_night',
          alerts.filter(a => a.type === 'late_night').length
        )}
      </View>

      {/* Alerts List */}
      <FlatList
        data={filteredAlerts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AlertListItem
            alert={item}
            onPress={() => handleAlertPress(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="bell-off"
            title="No Alerts"
            message={
              filter === 'all'
                ? 'No visitor alerts at the moment'
                : `No ${filter.replace('_', ' ')} alerts`
            }
          />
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.background,
    marginRight: theme.spacing.sm,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
  },
  filterChipText: {
    ...theme.textStyles.caption,
    fontFamily: theme.fontFamily.medium,
    color: theme.colors.textSecondary,
  },
  filterChipTextActive: {
    color: theme.colors.white,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl + 16, // Extra padding to ensure content is above navigation bar
  },
});

export default AlertsScreen;
