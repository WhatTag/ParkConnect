/**
 * ContactOptionsRow Component - Row of contact action buttons (Call, SMS, WhatsApp)
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { makePhoneCall, sendSMS, sendWhatsApp } from '../utils/contactUtils';

interface ContactOptionsRowProps {
  name: string;
  phone: string;
  label?: string;
  style?: ViewStyle;
  message?: string; // Custom message for SMS/WhatsApp
  compact?: boolean; // If true, shows icon-only buttons
}

export const ContactOptionsRow: React.FC<ContactOptionsRowProps> = ({
  name,
  phone,
  label,
  style,
  message,
  compact = false,
}) => {
  const handleCall = () => {
    makePhoneCall(phone, name);
  };

  const handleSMS = () => {
    sendSMS(phone, message, name);
  };

  const handleWhatsApp = () => {
    sendWhatsApp(phone, message, name);
  };

  if (compact) {
    return (
      <View style={[styles.compactContainer, style]}>
        {label && <Text style={styles.compactLabel}>{label}</Text>}
        <View style={styles.compactButtonsRow}>
          <TouchableOpacity
            style={[styles.compactButton, styles.callButton]}
            onPress={handleCall}
            activeOpacity={0.7}
          >
            <Icon name="phone" size={20} color={theme.colors.white} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.compactButton, styles.smsButton]}
            onPress={handleSMS}
            activeOpacity={0.7}
          >
            <Icon name="message-text" size={20} color={theme.colors.white} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.compactButton, styles.whatsappButton]}
            onPress={handleWhatsApp}
            activeOpacity={0.7}
          >
            <Icon name="whatsapp" size={20} color={theme.colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={styles.buttonsRow}>
        {/* Call Button */}
        <TouchableOpacity
          style={[styles.button, styles.callButton]}
          onPress={handleCall}
          activeOpacity={0.7}
        >
          <Icon name="phone" size={20} color={theme.colors.white} />
          <Text style={styles.buttonText}>Call</Text>
        </TouchableOpacity>

        {/* SMS Button */}
        <TouchableOpacity
          style={[styles.button, styles.smsButton]}
          onPress={handleSMS}
          activeOpacity={0.7}
        >
          <Icon name="message-text" size={20} color={theme.colors.white} />
          <Text style={styles.buttonText}>SMS</Text>
        </TouchableOpacity>

        {/* WhatsApp Button */}
        <TouchableOpacity
          style={[styles.button, styles.whatsappButton]}
          onPress={handleWhatsApp}
          activeOpacity={0.7}
        >
          <Icon name="whatsapp" size={20} color={theme.colors.white} />
          <Text style={styles.buttonText}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.xs,
  },
  label: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
    fontWeight: '600',
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.xs,
    ...theme.shadows.sm,
  },
  buttonText: {
    ...theme.textStyles.caption,
    color: theme.colors.white,
    fontWeight: '600',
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
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  compactLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  compactButtonsRow: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  compactButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
});

