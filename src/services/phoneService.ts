/**
 * Phone Service
 * Handles phone calls, SMS, and WhatsApp integration
 */

import { Linking, Platform, Alert } from 'react-native';
import { PermissionsAndroid } from 'react-native';
import { getSetting } from './appSettingsService';

/**
 * Call owner's phone number
 * Opens phone dialer with number
 */
export const callOwner = async (phoneNumber: string): Promise<void> => {
  try {
    // Validate phone number
    if (!validatePhoneNumber(phoneNumber)) {
      throw new Error('Invalid phone number');
    }

    // Check if confirmation is required
    const confirmBeforeCall = await getSetting('confirmBeforeCall');
    
    if (confirmBeforeCall) {
      return new Promise((resolve, reject) => {
        Alert.alert(
          'Make Call',
          `Call ${formatPhoneNumber(phoneNumber)}?`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => reject(new Error('Call cancelled')),
            },
            {
              text: 'Call',
              onPress: async () => {
                try {
                  await makeCall(phoneNumber);
                  resolve();
                } catch (error) {
                  reject(error);
                }
              },
            },
          ]
        );
      });
    }

    await makeCall(phoneNumber);
  } catch (error) {
    console.error('❌ Error calling owner:', error);
    throw error;
  }
};

/**
 * Internal function to make the actual call
 */
const makeCall = async (phoneNumber: string): Promise<void> => {
  const url = `tel:${phoneNumber}`;
  const canOpen = await Linking.canOpenURL(url);
  
  if (canOpen) {
    await Linking.openURL(url);
    console.log(`✅ Call initiated to ${phoneNumber}`);
  } else {
    throw new Error('Cannot make calls on this device');
  }
};

/**
 * Send SMS to phone number
 * Opens SMS app with pre-populated message
 */
export const sendSMS = async (
  phoneNumber: string,
  message: string = 'Regarding your vehicle at our community...'
): Promise<void> => {
  try {
    if (!validatePhoneNumber(phoneNumber)) {
      throw new Error('Invalid phone number');
    }

    const separator = Platform.OS === 'ios' ? '&' : '?';
    const url = `sms:${phoneNumber}${separator}body=${encodeURIComponent(message)}`;
    
    const canOpen = await Linking.canOpenURL(url);
    
    if (canOpen) {
      await Linking.openURL(url);
      console.log(`✅ SMS opened for ${phoneNumber}`);
    } else {
      throw new Error('Cannot send SMS on this device');
    }
  } catch (error) {
    console.error('❌ Error sending SMS:', error);
    throw error;
  }
};

/**
 * Open WhatsApp with phone number
 * Pre-populates message if provided
 */
export const openWhatsApp = async (
  phoneNumber: string,
  message?: string
): Promise<void> => {
  try {
    if (!validatePhoneNumber(phoneNumber)) {
      throw new Error('Invalid phone number');
    }

    // Format phone number for WhatsApp (remove spaces, add country code if needed)
    let formattedNumber = phoneNumber.replace(/\s/g, '');
    
    // Add country code if not present (assuming India +91)
    if (!formattedNumber.startsWith('+')) {
      formattedNumber = `+91${formattedNumber}`;
    }

    // Build WhatsApp URL
    let url = `whatsapp://send?phone=${formattedNumber}`;
    
    if (message) {
      url += `&text=${encodeURIComponent(message)}`;
    }

    const canOpen = await Linking.canOpenURL(url);
    
    if (canOpen) {
      await Linking.openURL(url);
      console.log(`✅ WhatsApp opened for ${phoneNumber}`);
    } else {
      throw new Error('WhatsApp is not installed');
    }
  } catch (error) {
    console.error('❌ Error opening WhatsApp:', error);
    throw error;
  }
};

/**
 * Check if device can make calls
 */
export const canMakeCall = async (): Promise<boolean> => {
  try {
    const url = 'tel:1234567890';
    return await Linking.canOpenURL(url);
  } catch (error) {
    console.error('❌ Error checking call capability:', error);
    return false;
  }
};

/**
 * Request CALL_PHONE permission (Android only)
 */
export const requestCallPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true; // iOS doesn't require permission for tel: URLs
  }

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CALL_PHONE,
      {
        title: 'Phone Call Permission',
        message: 'ParkConnect+ needs access to make phone calls',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      }
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    console.error('❌ Error requesting call permission:', error);
    return false;
  }
};

/**
 * Format phone number for display
 * Example: "9876543210" -> "+91 98765 43210"
 */
export const formatPhoneNumber = (number: string): string => {
  // Remove all non-digit characters
  const cleaned = number.replace(/\D/g, '');
  
  // Format for Indian numbers (10 digits)
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  
  // Format for numbers with country code
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
  }
  
  // Return as-is if format unknown
  return number;
};

/**
 * Validate phone number
 * Checks if number is valid (10 digits for India)
 */
export const validatePhoneNumber = (number: string): boolean => {
  const cleaned = number.replace(/\D/g, '');
  
  // Valid if 10 digits (Indian mobile)
  if (cleaned.length === 10) {
    return /^[6-9]\d{9}$/.test(cleaned);
  }
  
  // Valid if 12 digits with country code (91XXXXXXXXXX)
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return /^91[6-9]\d{9}$/.test(cleaned);
  }
  
  return false;
};

/**
 * Get country code
 * Returns default country code (India)
 */
export const getCountryCode = (): string => {
  return '+91';
};

/**
 * Check if WhatsApp is installed
 */
export const isWhatsAppInstalled = async (): Promise<boolean> => {
  try {
    const url = 'whatsapp://send?phone=1234567890';
    return await Linking.canOpenURL(url);
  } catch (error) {
    return false;
  }
};

/**
 * Get available contact methods
 * Returns array of available methods on this device
 */
export const getAvailableContactMethods = async (): Promise<string[]> => {
  const methods: string[] = [];
  
  if (await canMakeCall()) {
    methods.push('call');
  }
  
  // SMS is usually always available
  methods.push('sms');
  
  if (await isWhatsAppInstalled()) {
    methods.push('whatsapp');
  }
  
  return methods;
};

