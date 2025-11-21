/**
 * Empty State Component
 * Reusable component for displaying empty states
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme';
import { Button } from './Button';

interface EmptyStateProps {
  icon: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  iconColor?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  iconColor = theme.colors.textSecondary,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Icon name={icon} size={80} color={iconColor} style={styles.icon} />
      
      <Text style={styles.title}>{title}</Text>
      
      <Text style={styles.message}>{message}</Text>
      
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          style={styles.button}
        />
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xxl,
  },
  icon: {
    marginBottom: theme.spacing.lg,
    opacity: 0.6,
  },
  title: {
    ...theme.textStyles.h2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  message: {
    ...theme.textStyles.body1,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 22,
  },
  button: {
    marginTop: theme.spacing.md,
    minWidth: 200,
  },
});

/**
 * Usage Examples:
 * 
 * // No vehicles in directory
 * <EmptyState
 *   icon="car-off"
 *   title="No Vehicles Found"
 *   message="Add your first vehicle to get started"
 *   actionLabel="Add Vehicle"
 *   onAction={() => navigation.navigate('AddVehicle', { mode: 'add' })}
 * />
 * 
 * // No active visitors
 * <EmptyState
 *   icon="account-off"
 *   title="No Active Visitors"
 *   message="There are no visitors currently in the premises"
 *   actionLabel="Add Visitor"
 *   onAction={() => navigation.navigate('AddVehicle', { mode: 'add', category: 'Visitor' })}
 *   iconColor={theme.colors.accent}
 * />
 * 
 * // No search results
 * <EmptyState
 *   icon="magnify-close"
 *   title="No Results Found"
 *   message="Try adjusting your search or filters"
 * />
 * 
 * // Vehicle not found after scan
 * <EmptyState
 *   icon="file-alert"
 *   title="Vehicle Not Found"
 *   message="No record found for the scanned license plate"
 *   actionLabel="Add This Vehicle"
 *   onAction={handleAddVehicle}
 * />
 */

