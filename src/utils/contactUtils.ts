/**
 * Contact Utilities - Helper functions for initiating phone calls and messages
 */

import { Linking, Alert, Platform } from 'react-native';

/**
 * Initiate a phone call to the given phone number
 * @param phoneNumber - The phone number to call
 * @param contactName - Optional name of the contact for confirmation dialog
 */
export const makePhoneCall = async (phoneNumber: string, contactName?: string): Promise<void> => {
  try {
    // Clean the phone number (remove spaces, dashes, etc.)
    const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
    
    if (!cleanNumber) {
      Alert.alert('Error', 'Invalid phone number');
      return;
    }

    const phoneUrl = `tel:${cleanNumber}`;
    
    // Check if the device can make phone calls
    const canOpen = await Linking.canOpenURL(phoneUrl);
    
    if (!canOpen) {
      Alert.alert(
        'Cannot Make Call',
        'Your device does not support phone calls or the phone app is not available.'
      );
      return;
    }

    // Show confirmation dialog
    const contactLabel = contactName ? `${contactName} (${phoneNumber})` : phoneNumber;
    
    Alert.alert(
      'Make Phone Call',
      `Do you want to call ${contactLabel}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call',
          onPress: async () => {
            try {
              await Linking.openURL(phoneUrl);
            } catch (error) {
              console.error('Error making phone call:', error);
              Alert.alert('Error', 'Failed to initiate phone call');
            }
          },
        },
      ]
    );
  } catch (error) {
    console.error('Error in makePhoneCall:', error);
    Alert.alert('Error', 'Failed to initiate phone call');
  }
};

/**
 * Open SMS app with pre-filled phone number
 * @param phoneNumber - The phone number to send SMS to
 * @param message - Optional pre-filled message
 * @param contactName - Optional name of the contact for confirmation dialog
 */
export const sendSMS = async (
  phoneNumber: string,
  message?: string,
  contactName?: string
): Promise<void> => {
  try {
    const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');

    if (!cleanNumber) {
      Alert.alert('Error', 'Invalid phone number');
      return;
    }

    // Add default message if not provided
    const defaultMessage = message || 'Hello, regarding your vehicle parked at Potlapally Residency...';

    let smsUrl = `sms:${cleanNumber}`;

    // Add message (different format for iOS and Android)
    const separator = Platform.OS === 'ios' ? '&' : '?';
    smsUrl += `${separator}body=${encodeURIComponent(defaultMessage)}`;

    const canOpen = await Linking.canOpenURL(smsUrl);

    if (!canOpen) {
      Alert.alert('Error', 'Cannot open SMS app');
      return;
    }

    // Show confirmation dialog
    const contactLabel = contactName ? `${contactName} (${phoneNumber})` : phoneNumber;

    Alert.alert(
      'Send SMS',
      `Do you want to send an SMS to ${contactLabel}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Send',
          onPress: async () => {
            try {
              await Linking.openURL(smsUrl);
            } catch (error) {
              console.error('Error opening SMS app:', error);
              Alert.alert('Error', 'Failed to open SMS app');
            }
          },
        },
      ]
    );
  } catch (error) {
    console.error('Error sending SMS:', error);
    Alert.alert('Error', 'Failed to open SMS app');
  }
};

/**
 * Format phone number for display
 * @param phoneNumber - Raw phone number
 * @returns Formatted phone number
 */
export const formatPhoneNumber = (phoneNumber: string): string => {
  // Remove all non-numeric characters except +
  const cleaned = phoneNumber.replace(/[^0-9+]/g, '');
  
  // If it starts with country code, format accordingly
  if (cleaned.startsWith('+91') && cleaned.length === 13) {
    // Indian format: +91 XXXXX XXXXX
    return `+91 ${cleaned.slice(3, 8)} ${cleaned.slice(8)}`;
  }
  
  // If it's a 10-digit number, format as XXXXX XXXXX
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  
  // Return as-is if format is unknown
  return phoneNumber;
};

/**
 * Open WhatsApp with pre-filled phone number and message
 * @param phoneNumber - The phone number to send WhatsApp message to
 * @param message - Optional pre-filled message
 * @param contactName - Optional name of the contact for confirmation dialog
 */
export const sendWhatsApp = async (
  phoneNumber: string,
  message?: string,
  contactName?: string
): Promise<void> => {
  try {
    // Clean the phone number and ensure it has country code
    let cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');

    if (!cleanNumber) {
      Alert.alert('Error', 'Invalid phone number');
      return;
    }

    // Add +91 country code if not present (for Indian numbers)
    if (!cleanNumber.startsWith('+')) {
      if (cleanNumber.length === 10) {
        cleanNumber = `91${cleanNumber}`;
      }
    } else {
      // Remove the + sign for WhatsApp URL
      cleanNumber = cleanNumber.substring(1);
    }

    // Build WhatsApp URL
    let whatsappUrl = `whatsapp://send?phone=${cleanNumber}`;

    // Add default message if not provided
    const defaultMessage = message || 'Hello, regarding your vehicle parked at Potlapally Residency...';
    whatsappUrl += `&text=${encodeURIComponent(defaultMessage)}`;

    // Check if WhatsApp is installed
    const canOpen = await Linking.canOpenURL(whatsappUrl);

    if (!canOpen) {
      Alert.alert(
        'WhatsApp Not Available',
        'WhatsApp is not installed on your device. Please install WhatsApp to use this feature.',
        [
          { text: 'OK', style: 'cancel' },
          {
            text: 'Install WhatsApp',
            onPress: () => {
              const storeUrl = Platform.OS === 'ios'
                ? 'https://apps.apple.com/app/whatsapp-messenger/id310633997'
                : 'https://play.google.com/store/apps/details?id=com.whatsapp';
              Linking.openURL(storeUrl);
            },
          },
        ]
      );
      return;
    }

    // Show confirmation dialog
    const contactLabel = contactName ? `${contactName} (${phoneNumber})` : phoneNumber;

    Alert.alert(
      'Send WhatsApp Message',
      `Do you want to send a WhatsApp message to ${contactLabel}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Send',
          onPress: async () => {
            try {
              await Linking.openURL(whatsappUrl);
            } catch (error) {
              console.error('Error opening WhatsApp:', error);
              Alert.alert('Error', 'Failed to open WhatsApp');
            }
          },
        },
      ]
    );
  } catch (error) {
    console.error('Error in sendWhatsApp:', error);
    Alert.alert('Error', 'Failed to open WhatsApp');
  }
};

/**
 * Validate phone number
 * @param phoneNumber - Phone number to validate
 * @returns true if valid, false otherwise
 */
export const isValidPhoneNumber = (phoneNumber: string): boolean => {
  const cleaned = phoneNumber.replace(/[^0-9+]/g, '');

  // Check for Indian phone numbers (10 digits or +91 followed by 10 digits)
  if (cleaned.length === 10 && /^[6-9]\d{9}$/.test(cleaned)) {
    return true;
  }

  if (cleaned.length === 13 && /^\+91[6-9]\d{9}$/.test(cleaned)) {
    return true;
  }

  // Check for other international formats (basic validation)
  if (cleaned.startsWith('+') && cleaned.length >= 10 && cleaned.length <= 15) {
    return true;
  }

  return false;
};

