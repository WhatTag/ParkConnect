/**
 * VehicleCard Component - Display vehicle information in a card
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme';
import type { Vehicle } from '../../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onPress?: () => void;
  onCall?: () => void;
  showActions?: boolean;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  onPress,
  onCall,
  showActions = true,
}) => {
  const handleCall = () => {
    if (onCall) {
      onCall();
    } else {
      Linking.openURL(`tel:${vehicle.phone}`);
    }
  };

  const getCategoryColor = () => {
    return vehicle.category === 'Owner' ? theme.colors.ownerColor : theme.colors.visitorColor;
  };

  const getVehicleTypeIcon = () => {
    return vehicle.vehicle_type === '2W' ? 'motorbike' : 'car';
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon
            name={getVehicleTypeIcon()}
            size={theme.iconSize.lg}
            color={getCategoryColor()}
          />
          <View style={styles.headerText}>
            <Text style={styles.vehicleNumber}>{vehicle.vehicle_number}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor() }]}>
              <Text style={styles.categoryText}>{vehicle.category}</Text>
            </View>
          </View>
        </View>
        {showActions && (
          <TouchableOpacity onPress={handleCall} style={styles.callButton}>
            <Icon name="phone" size={theme.iconSize.md} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Details */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Icon name="account" size={theme.iconSize.sm} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>{vehicle.owner_name}</Text>
        </View>

        <View style={styles.detailRow}>
          <Icon name="phone" size={theme.iconSize.sm} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>{vehicle.phone}</Text>
        </View>

        <View style={styles.detailRow}>
          <Icon name="home" size={theme.iconSize.sm} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>Apt {vehicle.apartment_number}</Text>
        </View>

        {vehicle.notes && (
          <View style={styles.detailRow}>
            <Icon name="note-text" size={theme.iconSize.sm} color={theme.colors.textSecondary} />
            <Text style={styles.detailText} numberOfLines={2}>
              {vehicle.notes}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.cardPadding.medium,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerText: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  vehicleNumber: {
    ...theme.textStyles.h4,
    marginBottom: theme.spacing.xs,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  categoryText: {
    ...theme.textStyles.caption,
    color: theme.colors.white,
    fontWeight: '600',
  },
  callButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.primaryLight,
  },
  details: {
    gap: theme.spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    ...theme.textStyles.body2,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
});

export default VehicleCard;

