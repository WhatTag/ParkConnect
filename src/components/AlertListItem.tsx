/**
 * Alert List Item Component
 * Displays a single visitor alert
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import type { VisitorAlert } from '../types/alerts';
import { makePhoneCall, sendSMS, sendWhatsApp } from '../utils/contactUtils';

interface AlertListItemProps {
  alert: VisitorAlert;
  onPress?: () => void;
  showContactButton?: boolean;
}

const ALERT_ICONS = {
  overstay: 'clock-alert',
  frequent: 'account-alert',
  late_night: 'weather-night',
};

const ALERT_COLORS = {
  high: theme.colors.error,
  medium: theme.colors.warning,
  low: theme.colors.info,
};

export const AlertListItem: React.FC<AlertListItemProps> = ({
  alert,
  onPress,
  showContactButton = true,
}) => {
  const iconName = ALERT_ICONS[alert.type];
  const color = ALERT_COLORS[alert.severity];
  const [showContactOptions, setShowContactOptions] = useState(false);

  const handleCall = (e: any) => {
    e.stopPropagation();
    makePhoneCall(alert.vehicle.phone, alert.vehicle.owner_name);
  };

  const handleSMS = (e: any) => {
    e.stopPropagation();
    const message = `Hello ${alert.vehicle.owner_name}, regarding your vehicle ${alert.vehicle.vehicle_number} at Potlapally Residency. ${alert.message}`;
    sendSMS(alert.vehicle.phone, message, alert.vehicle.owner_name);
  };

  const handleWhatsApp = (e: any) => {
    e.stopPropagation();
    const message = `Hello ${alert.vehicle.owner_name}, regarding your vehicle ${alert.vehicle.vehicle_number} at Potlapally Residency. ${alert.message}`;
    sendWhatsApp(alert.vehicle.phone, message, alert.vehicle.owner_name);
  };

  const toggleContactOptions = (e: any) => {
    e.stopPropagation();
    setShowContactOptions(!showContactOptions);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Icon name={iconName} size={24} color={color} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.vehicleNumber}>{alert.vehicle.vehicle_number}</Text>
          <View style={[styles.severityBadge, { backgroundColor: color }]}>
            <Text style={styles.severityText}>
              {alert.severity.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.message}>{alert.message}</Text>

        <View style={styles.footer}>
          <Text style={styles.ownerName}>{alert.vehicle.owner_name}</Text>
          {alert.vehicle.apartment_number && (
            <Text style={styles.apartment}>
              Apt {alert.vehicle.apartment_number}
            </Text>
          )}
        </View>

        {/* Contact Options */}
        {showContactButton && alert.vehicle.phone && (
          <View style={styles.contactContainer}>
            {!showContactOptions ? (
              <TouchableOpacity
                style={styles.contactToggleButton}
                onPress={toggleContactOptions}
                activeOpacity={0.7}
              >
                <Icon name="phone" size={16} color={theme.colors.primary} />
                <Text style={styles.contactButtonText}>Contact Visitor</Text>
                <Icon name="chevron-down" size={16} color={theme.colors.primary} />
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.contactToggleButton}
                  onPress={toggleContactOptions}
                  activeOpacity={0.7}
                >
                  <Icon name="phone" size={16} color={theme.colors.primary} />
                  <Text style={styles.contactButtonText}>Contact Visitor</Text>
                  <Icon name="chevron-up" size={16} color={theme.colors.primary} />
                </TouchableOpacity>

                <View style={styles.contactOptionsRow}>
                  <TouchableOpacity
                    style={[styles.contactOptionButton, styles.callButton]}
                    onPress={handleCall}
                    activeOpacity={0.7}
                  >
                    <Icon name="phone" size={18} color={theme.colors.white} />
                    <Text style={styles.contactOptionText}>Call</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.contactOptionButton, styles.smsButton]}
                    onPress={handleSMS}
                    activeOpacity={0.7}
                  >
                    <Icon name="message-text" size={18} color={theme.colors.white} />
                    <Text style={styles.contactOptionText}>SMS</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.contactOptionButton, styles.whatsappButton]}
                    onPress={handleWhatsApp}
                    activeOpacity={0.7}
                  >
                    <Icon name="whatsapp" size={18} color={theme.colors.white} />
                    <Text style={styles.contactOptionText}>WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        )}
      </View>

      <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  vehicleNumber: {
    ...theme.textStyles.h4,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamily.bold,
  },
  severityBadge: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  severityText: {
    ...theme.textStyles.caption,
    color: theme.colors.white,
    fontFamily: theme.fontFamily.bold,
    fontSize: 10,
  },
  message: {
    ...theme.textStyles.body2,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerName: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  apartment: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    fontFamily: theme.fontFamily.medium,
  },
  contactContainer: {
    marginTop: theme.spacing.sm,
  },
  contactToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
  },
  contactButtonText: {
    ...theme.textStyles.caption,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  contactOptionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  contactOptionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    ...theme.shadows.sm,
  },
  contactOptionText: {
    ...theme.textStyles.caption,
    color: theme.colors.white,
    fontWeight: '600',
    fontSize: 11,
  },
  callButton: {
    backgroundColor: theme.colors.primary,
  },
  smsButton: {
    backgroundColor: '#2196F3', // Blue for SMS
  },
  whatsappButton: {
    backgroundColor: '#25D366', // WhatsApp green
  },
});

