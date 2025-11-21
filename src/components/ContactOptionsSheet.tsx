/**
 * Contact Options Sheet Component
 * Bottom sheet with contact action options
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  TouchableWithoutFeedback,
  Clipboard,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import {
  callOwner,
  sendSMS,
  openWhatsApp,
  formatPhoneNumber,
  isWhatsAppInstalled,
} from '../services/phoneService';

interface ContactOptionsSheetProps {
  visible: boolean;
  phoneNumber: string;
  ownerName: string;
  onDismiss: () => void;
}

interface ContactOption {
  id: string;
  label: string;
  icon: string;
  color: string;
  action: () => Promise<void>;
  available: boolean;
}

export const ContactOptionsSheet: React.FC<ContactOptionsSheetProps> = ({
  visible,
  phoneNumber,
  ownerName,
  onDismiss,
}) => {
  const [slideAnim] = useState(new Animated.Value(0));
  const [whatsappAvailable, setWhatsappAvailable] = useState(false);

  useEffect(() => {
    checkWhatsApp();
  }, []);

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const checkWhatsApp = async () => {
    const available = await isWhatsAppInstalled();
    setWhatsappAvailable(available);
  };

  const handleCall = async () => {
    try {
      await callOwner(phoneNumber);
      onDismiss();
    } catch (error: any) {
      if (error.message !== 'Call cancelled') {
        Alert.alert('Error', 'Failed to make call');
      }
    }
  };

  const handleSMS = async () => {
    try {
      await sendSMS(phoneNumber, `Hi ${ownerName}, regarding your vehicle...`);
      onDismiss();
    } catch (error) {
      Alert.alert('Error', 'Failed to open SMS');
    }
  };

  const handleWhatsApp = async () => {
    try {
      await openWhatsApp(phoneNumber, `Hi ${ownerName}, regarding your vehicle...`);
      onDismiss();
    } catch (error) {
      Alert.alert('Error', 'Failed to open WhatsApp');
    }
  };

  const handleCopy = () => {
    Clipboard.setString(phoneNumber);
    Alert.alert('Copied', 'Phone number copied to clipboard');
    onDismiss();
  };

  const options: ContactOption[] = [
    {
      id: 'call',
      label: 'Call',
      icon: 'phone',
      color: theme.colors.success,
      action: handleCall,
      available: true,
    },
    {
      id: 'sms',
      label: 'Send SMS',
      icon: 'message-text',
      color: theme.colors.primary,
      action: handleSMS,
      available: true,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: 'whatsapp',
      color: '#25D366',
      action: handleWhatsApp,
      available: whatsappAvailable,
    },
    {
      id: 'copy',
      label: 'Copy Number',
      icon: 'content-copy',
      color: theme.colors.textSecondary,
      action: async () => handleCopy(),
      available: true,
    },
  ];

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <TouchableWithoutFeedback onPress={onDismiss}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.sheet,
                {
                  transform: [{ translateY }],
                },
              ]}
            >
              {/* Handle */}
              <View style={styles.handle} />

              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.ownerName}>{ownerName}</Text>
                <Text style={styles.phoneNumber}>
                  {formatPhoneNumber(phoneNumber)}
                </Text>
              </View>

              {/* Options */}
              <View style={styles.options}>
                {options.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.option,
                      !option.available && styles.optionDisabled,
                    ]}
                    onPress={option.action}
                    disabled={!option.available}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: option.color + '20' },
                      ]}
                    >
                      <Icon
                        name={option.icon}
                        size={24}
                        color={option.available ? option.color : theme.colors.textSecondary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.optionLabel,
                        !option.available && styles.optionLabelDisabled,
                      ]}
                    >
                      {option.label}
                    </Text>
                    {!option.available && (
                      <Text style={styles.unavailableText}>Not available</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Cancel Button */}
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onDismiss}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    paddingBottom: theme.spacing.xl,
    ...theme.shadows.xl,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  header: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  ownerName: {
    ...theme.textStyles.h3,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  phoneNumber: {
    ...theme.textStyles.body1,
    color: theme.colors.textSecondary,
  },
  options: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  optionLabel: {
    ...theme.textStyles.body1,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamily.medium,
    flex: 1,
  },
  optionLabelDisabled: {
    color: theme.colors.textSecondary,
  },
  unavailableText: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  cancelButton: {
    marginHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
  },
  cancelButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.textPrimary,
  },
});

/**
 * Usage Example in VehicleDetailsScreen:
 * 
 * import { ContactOptionsSheet } from '../components/ContactOptionsSheet';
 * 
 * const [showContactSheet, setShowContactSheet] = useState(false);
 * 
 * <Button
 *   title="Contact Owner"
 *   onPress={() => setShowContactSheet(true)}
 *   icon="phone"
 * />
 * 
 * <ContactOptionsSheet
 *   visible={showContactSheet}
 *   phoneNumber={vehicle.phone}
 *   ownerName={vehicle.owner_name}
 *   onDismiss={() => setShowContactSheet(false)}
 * />
 */

