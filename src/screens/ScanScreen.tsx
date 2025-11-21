/**
 * Scan Screen - OCR Camera for license plate scanning
 * Real implementation with ML Kit Text Recognition
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Platform,
  Linking,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import type { ScanScreenNavigationProp } from '../navigation/types';
import { extractNumberPlates, getBestNumberPlate, type NumberPlateMatch } from '../utils/numberPlateOCR';
import { formatVehicleNumber, formatVehicleNumberRealtime, validateVehicleNumber } from '../utils/validation';
import { getVehicleByNumber } from '../services/database';

export const ScanScreen: React.FC = () => {
  const navigation = useNavigation<ScanScreenNavigationProp>();
  const camera = useRef<Camera>(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedPlate, setDetectedPlate] = useState<NumberPlateMatch | null>(null);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [detectedText, setDetectedText] = useState('');

  useEffect(() => {
    checkCameraPermission();
  }, []);

  const checkCameraPermission = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        Alert.alert(
          'Camera Permission Required',
          'Please grant camera permission to scan number plates.',
          [
            { text: 'Cancel', onPress: () => navigation.goBack() },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }
    }
  };

  const handleClose = () => {
    navigation.goBack();
  };

  const captureAndRecognize = async () => {
    if (!camera.current || isProcessing) return;

    setIsProcessing(true);
    setDetectedText('');
    setDetectedPlate(null);

    try {
      // Take photo
      const photo = await camera.current.takePhoto({
        flash: 'off',
        enableShutterSound: false,
      });

      // Recognize text using ML Kit
      const result = await TextRecognition.recognize(`file://${photo.path}`);

      console.log('📸 OCR Result:', result.text);
      setDetectedText(result.text);

      // Extract number plates from recognized text
      const plates = extractNumberPlates(result.text);

      if (plates.length > 0) {
        const bestPlate = plates[0];
        console.log('✅ Detected plate:', bestPlate);
        setDetectedPlate(bestPlate);

        // Auto-confirm if confidence is high
        if (bestPlate.confidence >= 85) {
          setTimeout(() => {
            handleConfirmPlate(bestPlate.formatted);
          }, 1000);
        }
      } else {
        Alert.alert(
          'No Number Plate Detected',
          'Could not detect a valid number plate. Please try again or enter manually.',
          [
            { text: 'Retry', style: 'cancel' },
            { text: 'Manual Entry', onPress: () => setShowManualEntry(true) },
          ]
        );
      }
    } catch (error) {
      console.error('❌ OCR Error:', error);
      Alert.alert(
        'Scan Failed',
        'Failed to scan number plate. Please try again or enter manually.',
        [
          { text: 'Retry', style: 'cancel' },
          { text: 'Manual Entry', onPress: () => setShowManualEntry(true) },
        ]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmPlate = async (plateNumber: string) => {
    try {
      setIsProcessing(true);

      // Check if vehicle exists in database
      console.log('🔍 Looking up vehicle:', plateNumber);
      const vehicle = await getVehicleByNumber(plateNumber);

      if (vehicle) {
        // Vehicle found - navigate directly to VehicleDetailsScreen
        console.log('✅ Vehicle found:', vehicle);
        navigation.navigate('VehicleDetails', { vehicle });
      } else {
        // Vehicle not found - navigate to RecordNotFoundScreen
        console.log('❌ Vehicle not found');
        navigation.navigate('RecordNotFound', { scannedNumber: plateNumber });
      }
    } catch (error) {
      console.error('❌ Error looking up vehicle:', error);
      Alert.alert(
        'Error',
        'Failed to look up vehicle. Please try again.',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('RecordNotFound', { scannedNumber: plateNumber });
            },
          },
        ]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = () => {
    if (manualInput.trim().length === 0) {
      Alert.alert('Error', 'Please enter a vehicle number');
      return;
    }

    // Validate the input
    if (!validateVehicleNumber(manualInput)) {
      Alert.alert(
        'Invalid Format',
        'Please enter a valid vehicle number.\nExample: MH-12-AB-1234 or MH12AB1234'
      );
      return;
    }

    const formatted = formatVehicleNumber(manualInput);
    handleConfirmPlate(formatted);
  };

  const handleManualInputChange = (text: string) => {
    // Apply real-time formatting as user types
    const formatted = formatVehicleNumberRealtime(text);
    setManualInput(formatted);
  };

  // Show loading while checking permissions
  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  // Show permission denied message
  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Icon name="close" size={32} color={theme.colors.white} />
        </TouchableOpacity>
        <View style={styles.permissionContainer}>
          <Icon name="camera-off" size={80} color={theme.colors.gray400} />
          <Text style={styles.permissionText}>Camera Permission Required</Text>
          <Text style={styles.permissionSubtext}>
            Please grant camera permission to scan number plates
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={() => Linking.openSettings()}
          >
            <Text style={styles.permissionButtonText}>Open Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show error if no camera device
  if (!device) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Icon name="close" size={32} color={theme.colors.white} />
        </TouchableOpacity>
        <View style={styles.permissionContainer}>
          <Icon name="camera-off" size={80} color={theme.colors.gray400} />
          <Text style={styles.permissionText}>No Camera Available</Text>
          <Text style={styles.permissionSubtext}>
            Could not access camera device
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Camera View */}
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!showManualEntry}
        photo={true}
      />

      {/* Close Button */}
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Icon name="close" size={32} color={theme.colors.white} />
      </TouchableOpacity>

      {/* Scan Frame Overlay */}
      {!showManualEntry && (
        <View style={styles.scanFrame}>
          <View style={styles.corner} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />
        </View>
      )}

      {/* Detected Plate Display */}
      {detectedPlate && !showManualEntry && (
        <View style={styles.detectedContainer}>
          <View style={styles.detectedCard}>
            <Icon name="check-circle" size={32} color={theme.colors.success} />
            <View style={styles.detectedInfo}>
              <Text style={styles.detectedLabel}>Detected Number Plate</Text>
              <Text style={styles.detectedPlate}>{detectedPlate.formatted}</Text>
              <Text style={styles.detectedConfidence}>
                Confidence: {Math.round(detectedPlate.confidence)}%
              </Text>
            </View>
          </View>
          <View style={styles.detectedActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.retryButton]}
              onPress={() => {
                setDetectedPlate(null);
                setDetectedText('');
              }}
            >
              <Icon name="refresh" size={20} color={theme.colors.white} />
              <Text style={styles.actionButtonText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.confirmButton]}
              onPress={() => handleConfirmPlate(detectedPlate.formatted)}
            >
              <Icon name="check" size={20} color={theme.colors.white} />
              <Text style={styles.actionButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Manual Entry Modal */}
      {showManualEntry && (
        <View style={styles.manualEntryContainer}>
          <View style={styles.manualEntryCard}>
            <Text style={styles.manualEntryTitle}>Enter Number Plate Manually</Text>
            <Text style={styles.manualEntryHint}>
              Format: XX-00-XX-0000 (e.g., MH-12-AB-1234)
            </Text>
            <TextInput
              style={styles.manualInput}
              value={manualInput}
              onChangeText={handleManualInputChange}
              placeholder="MH-12-AB-1234"
              placeholderTextColor={theme.colors.gray400}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              maxLength={15}
            />
            <View style={styles.manualActions}>
              <TouchableOpacity
                style={[styles.manualButton, styles.manualCancelButton]}
                onPress={() => {
                  setShowManualEntry(false);
                  setManualInput('');
                }}
              >
                <Text style={styles.manualCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.manualButton, styles.manualSubmitButton]}
                onPress={handleManualSubmit}
              >
                <Text style={styles.manualSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Instructions */}
      {!detectedPlate && !showManualEntry && (
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            Position license plate within frame
          </Text>
          {detectedText && (
            <Text style={styles.debugText}>
              Detected: {detectedText.substring(0, 50)}...
            </Text>
          )}
        </View>
      )}

      {/* Bottom Actions */}
      {!detectedPlate && !showManualEntry && (
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.manualEntryButton}
            onPress={() => setShowManualEntry(true)}
          >
            <Icon name="keyboard" size={20} color={theme.colors.white} />
            <Text style={styles.manualEntryButtonText}>Manual Entry</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.scanButton, isProcessing && styles.scanButtonDisabled]}
            onPress={captureAndRecognize}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={theme.colors.white} />
            ) : (
              <Icon name="camera-iris" size={32} color={theme.colors.white} />
            )}
            <Text style={styles.scanButtonText}>
              {isProcessing ? 'Processing...' : 'Capture'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  permissionText: {
    ...theme.textStyles.h3,
    color: theme.colors.white,
    marginTop: theme.spacing.lg,
    textAlign: 'center',
  },
  permissionSubtext: {
    ...theme.textStyles.body2,
    color: theme.colors.gray400,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  permissionButton: {
    marginTop: theme.spacing.xl,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  permissionButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
  },
  scanFrame: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    right: '10%',
    height: 150,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: theme.colors.primary,
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTopRight: {
    left: undefined,
    right: -2,
    borderLeftWidth: 0,
    borderRightWidth: 4,
  },
  cornerBottomLeft: {
    top: undefined,
    bottom: -2,
    borderTopWidth: 0,
    borderBottomWidth: 4,
  },
  cornerBottomRight: {
    top: undefined,
    left: undefined,
    right: -2,
    bottom: -2,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 4,
    borderBottomWidth: 4,
  },
  detectedContainer: {
    position: 'absolute',
    top: 100,
    left: theme.spacing.md,
    right: theme.spacing.md,
    zIndex: 5,
  },
  detectedCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.success,
  },
  detectedInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  detectedLabel: {
    ...theme.textStyles.caption,
    color: theme.colors.gray400,
    marginBottom: 4,
  },
  detectedPlate: {
    ...theme.textStyles.h2,
    color: theme.colors.white,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  detectedConfidence: {
    ...theme.textStyles.caption,
    color: theme.colors.success,
    marginTop: 4,
  },
  detectedActions: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.xs,
  },
  retryButton: {
    backgroundColor: theme.colors.gray600,
  },
  confirmButton: {
    backgroundColor: theme.colors.success,
  },
  actionButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
  },
  manualEntryContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    zIndex: 20,
  },
  manualEntryCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  manualEntryTitle: {
    ...theme.textStyles.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  manualEntryHint: {
    ...theme.textStyles.caption,
    color: theme.colors.gray600,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  manualInput: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    ...theme.textStyles.h2,
    color: theme.colors.text,
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: theme.spacing.lg,
  },
  manualActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  manualButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  manualCancelButton: {
    backgroundColor: theme.colors.gray200,
  },
  manualSubmitButton: {
    backgroundColor: theme.colors.primary,
  },
  manualCancelText: {
    ...theme.textStyles.button,
    color: theme.colors.gray700,
  },
  manualSubmitText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
  },
  instructionsContainer: {
    position: 'absolute',
    bottom: 140,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  instructionsText: {
    ...theme.textStyles.body1,
    color: theme.colors.white,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  debugText: {
    ...theme.textStyles.caption,
    color: theme.colors.gray400,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
  },
  manualEntryButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.round,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.gray600,
  },
  manualEntryButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
    fontSize: 14,
  },
  scanButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.round,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minWidth: 140,
    justifyContent: 'center',
  },
  scanButtonDisabled: {
    opacity: 0.6,
  },
  scanButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
    textTransform: 'none',
  },
});

export default ScanScreen;

