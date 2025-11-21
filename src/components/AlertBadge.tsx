/**
 * Alert Badge Component
 * Shows alert count badge
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';

interface AlertBadgeProps {
  count: number;
  onPress?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export const AlertBadge: React.FC<AlertBadgeProps> = ({
  count,
  onPress,
  size = 'medium',
}) => {
  if (count === 0) return null;

  const iconSize = size === 'small' ? 20 : size === 'medium' ? 24 : 28;
  const badgeSize = size === 'small' ? 16 : size === 'medium' ? 20 : 24;
  const fontSize = size === 'small' ? 10 : size === 'medium' ? 12 : 14;

  const content = (
    <View style={styles.container}>
      <Icon name="bell-alert" size={iconSize} color={theme.colors.error} />
      {count > 0 && (
        <View style={[styles.badge, { width: badgeSize, height: badgeSize }]}>
          <Text style={[styles.badgeText, { fontSize }]}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    padding: theme.spacing.xs,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: theme.colors.error,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.white,
  },
  badgeText: {
    color: theme.colors.white,
    fontFamily: theme.fontFamily.bold,
    textAlign: 'center',
  },
});

