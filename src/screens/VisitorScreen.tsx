/**
 * Visitor Screen - Manage active visitors
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Button } from '../components/common';
import { ContactOptionsRow } from '../components/ContactOptionsRow';
import type { VisitorScreenNavigationProp } from '../navigation/types';
import { getActiveVisitorsWithContact, markVisitorExit, deleteVehicle } from '../services/database';
import type { VisitorWithContact } from '../types';

export const VisitorScreen: React.FC = () => {
  const navigation = useNavigation<VisitorScreenNavigationProp>();
  const [visitors, setVisitors] = useState<VisitorWithContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadVisitors();
    }, [])
  );

  const loadVisitors = async () => {
    try {
      setLoading(true);
      const activeVisitors = await getActiveVisitorsWithContact();
      setVisitors(activeVisitors);
    } catch (error) {
      console.error('❌ Error loading visitors:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadVisitors();
  };

  const handleMarkExit = (visitId: number, vehicleNumber: string) => {
    Alert.alert(
      'Mark Exit',
      `Mark exit for ${vehicleNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Exit',
          onPress: async () => {
            try {
              await markVisitorExit(visitId);
              Alert.alert('Success', 'Visitor exit marked');
              loadVisitors();
            } catch (error) {
              console.error('❌ Error marking exit:', error);
              Alert.alert('Error', 'Failed to mark exit');
            }
          },
        },
      ]
    );
  };

  const handleDelete = (vehicleId: number, vehicleNumber: string) => {
    Alert.alert(
      'Delete Visitor',
      `Permanently delete visitor ${vehicleNumber}? This will remove the vehicle record and all visit history.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // deleteVehicle() handles both VEHICLES and VISIT_LOG deletion in a transaction
              await deleteVehicle(vehicleId);
              Alert.alert('Success', 'Visitor deleted successfully');
              loadVisitors();
            } catch (error) {
              console.error('❌ Error deleting visitor:', error);
              Alert.alert('Error', 'Failed to delete visitor');
            }
          },
        },
      ]
    );
  };

  const formatDuration = (entryTime: string): string => {
    const entry = new Date(entryTime);
    const now = new Date();
    const diffMs = now.getTime() - entry.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) {
      return `${diffMins} min${diffMins !== 1 ? 's' : ''}`;
    }
    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  };

  const renderVisitor = ({ item }: { item: VisitorWithContact }) => (
    <View style={styles.visitorCard}>
      <View style={styles.visitorHeader}>
        <Icon name="account-clock" size={32} color={theme.colors.visitorColor} />
        <View style={styles.visitorInfo}>
          <Text style={styles.vehicleNumber}>{item.vehicle_number}</Text>
          <Text style={styles.ownerName}>{item.owner_name}</Text>
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(item.entry_time!)}</Text>
        </View>
      </View>

      <View style={styles.visitorDetails}>
        <View style={styles.detailRow}>
          <Icon name="clock-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>
            Entry: {new Date(item.entry_time!).toLocaleString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="phone" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>{item.phone}</Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="home" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>Apt {item.apartment_number}</Text>
        </View>
        {item.unit_owner_name && item.unit_owner_phone && (
          <View style={styles.detailRow}>
            <Icon name="home-account" size={16} color={theme.colors.secondary} />
            <Text style={styles.detailText}>
              Unit Owner: {item.unit_owner_name}
            </Text>
          </View>
        )}
      </View>

      {/* Contact Options */}
      <View style={styles.contactSection}>
        <ContactOptionsRow
          name={item.owner_name}
          phone={item.phone}
          label="Contact Visitor"
          message={`Hello ${item.owner_name}, regarding your vehicle ${item.vehicle_number} parked at Potlapally Residency...`}
          compact
        />

        {item.unit_owner_phone && (
          <ContactOptionsRow
            name={item.unit_owner_name || 'Unit Owner'}
            phone={item.unit_owner_phone}
            label="Contact Unit Owner"
            message={`Hello ${item.unit_owner_name}, regarding visitor vehicle ${item.vehicle_number} at your unit...`}
            compact
            style={styles.contactRowSpacing}
          />
        )}
      </View>

      <View style={styles.visitorActions}>
        <Button
          title="Mark Exit"
          icon="exit-to-app"
          onPress={() => handleMarkExit(item.visit_id!, item.vehicle_number)}
          variant="primary"
          size="small"
          style={styles.actionButton}
        />
        <Button
          title="Delete"
          icon="delete"
          onPress={() => handleDelete(item.id, item.vehicle_number)}
          variant="outlined"
          size="small"
          style={styles.actionButton}
        />
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="account-check" size={64} color={theme.colors.textSecondary} />
      <Text style={styles.emptyText}>No active visitors</Text>
      <Text style={styles.emptySubtext}>All visitors have exited</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={visitors}
        keyExtractor={(item) => item.visit_id.toString()}
        renderItem={renderVisitor}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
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
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl + 16, // Extra padding to ensure content is above navigation bar
  },
  visitorCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  visitorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  visitorInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  vehicleNumber: {
    ...theme.textStyles.h4,
  },
  ownerName: {
    ...theme.textStyles.body2,
    marginTop: theme.spacing.xs,
  },
  durationBadge: {
    backgroundColor: theme.colors.accentLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  durationText: {
    ...theme.textStyles.caption,
    color: theme.colors.accentDark,
    fontWeight: '600',
  },
  visitorDetails: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  detailText: {
    ...theme.textStyles.body2,
  },
  contactSection: {
    marginBottom: theme.spacing.md,
  },
  contactRowSpacing: {
    marginTop: theme.spacing.sm,
  },
  visitorActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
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
  },
});

export default VisitorScreen;

