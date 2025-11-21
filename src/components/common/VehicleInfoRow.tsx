/**
 * Vehicle Info Row Component
 * Displays a single row of vehicle information with icon, label, and value
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme';

interface VehicleInfoRowProps {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
  valueStyle?: TextStyle;
  showDivider?: boolean;
  iconColor?: string;
}

export const VehicleInfoRow: React.FC<VehicleInfoRowProps> = ({
  icon,
  label,
  value,
  onPress,
  valueStyle,
  showDivider = true,
  iconColor = theme.colors.primary,
}) => {
  const content = (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Icon name={icon} size={24} color={iconColor} />
      </View>
      
      <View style={styles.contentContainer}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, valueStyle]}>{value}</Text>
      </View>
      
      {onPress && (
        <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
      )}
    </View>
  );

  if (onPress) {
    return (
      <>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${value}`}
        >
          {content}
        </TouchableOpacity>
        {showDivider && <View style={styles.divider} />}
      </>
    );
  }

  return (
    <>
      {content}
      {showDivider && <View style={styles.divider} />}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  contentContainer: {
    flex: 1,
  },
  label: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  value: {
    ...theme.textStyles.body1,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamily.medium,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginLeft: 72, // Align with content (40 icon + 16 margin + 16 padding)
  },
});

/**
 * Usage Examples in VehicleDetailsScreen:
 * 
 * <VehicleInfoRow
 *   icon="card-account-details"
 *   label="Owner Name"
 *   value={vehicle.owner_name}
 * />
 * 
 * <VehicleInfoRow
 *   icon="phone"
 *   label="Phone Number"
 *   value={vehicle.phone}
 *   onPress={() => Linking.openURL(`tel:${vehicle.phone}`)}
 *   iconColor={theme.colors.success}
 * />
 * 
 * <VehicleInfoRow
 *   icon="home"
 *   label="Apartment"
 *   value={vehicle.apartment_number}
 * />
 * 
 * <VehicleInfoRow
 *   icon="car"
 *   label="Vehicle Type"
 *   value={vehicle.vehicle_type === '2W' ? 'Two Wheeler' : 'Four Wheeler'}
 * />
 * 
 * <VehicleInfoRow
 *   icon="tag"
 *   label="Category"
 *   value={vehicle.category}
 *   valueStyle={{
 *     color: vehicle.category === 'Owner' ? theme.colors.primary : theme.colors.accent
 *   }}
 * />
 * 
 * <VehicleInfoRow
 *   icon="calendar"
 *   label="Registered On"
 *   value={formatDateOnly(vehicle.created_at)}
 *   showDivider={false}
 * />
 */

