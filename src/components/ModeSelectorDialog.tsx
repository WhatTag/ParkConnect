/**
 * Mode Selector Dialog Component
 * Modal for switching between user modes
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { UserMode, MODE_CONFIGS } from '../types/modes';
import { Button } from './common/Button';

interface ModeSelectorDialogProps {
  visible: boolean;
  currentMode: UserMode;
  onDismiss: () => void;
  onModeSelect: (mode: UserMode, pin?: string) => void;
}

export const ModeSelectorDialog: React.FC<ModeSelectorDialogProps> = ({
  visible,
  currentMode,
  onDismiss,
  onModeSelect,
}) => {
  const [selectedMode, setSelectedMode] = useState<UserMode>(currentMode);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Reset state when dialog opens or closes
  useEffect(() => {
    if (visible) {
      setSelectedMode(currentMode);
      setPin('');
      setPinError('');
      setIsLoading(false); // Reset loading state when dialog opens
    } else {
      // Reset loading state when dialog closes
      setIsLoading(false);
    }
  }, [visible, currentMode]);

  const handleModeSelect = (mode: UserMode) => {
    setSelectedMode(mode);
    setPin('');
    setPinError('');
  };

  const handleConfirm = () => {
    // If Admin or Resident mode selected, validate PIN
    if (selectedMode === 'Admin' || selectedMode === 'Resident') {
      if (!pin || pin.length < 4) {
        setPinError('Please enter a valid 4-digit PIN');
        return;
      }
    }

    setIsLoading(true);
    onModeSelect(selectedMode, pin);
  };

  const modes: UserMode[] = ['Resident', 'Security', 'Admin'];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Select Mode</Text>
            <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Icon name="close" size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Mode Cards */}
            {modes.map((mode) => {
              const config = MODE_CONFIGS[mode];
              const isSelected = selectedMode === mode;
              const isCurrent = currentMode === mode;

              return (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.modeCard,
                    isSelected && styles.modeCardSelected,
                  ]}
                  onPress={() => handleModeSelect(mode)}
                  activeOpacity={0.7}
                >
                  {/* Icon */}
                  <View style={[styles.iconContainer, { backgroundColor: config.color + '20' }]}>
                    <Icon name={config.icon} size={32} color={config.color} />
                  </View>

                  {/* Content */}
                  <View style={styles.modeContent}>
                    <View style={styles.modeHeader}>
                      <Text style={styles.modeName}>{config.name}</Text>
                      {isCurrent && (
                        <View style={styles.currentBadge}>
                          <Text style={styles.currentBadgeText}>Current</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.modeDescription}>{config.description}</Text>
                  </View>

                  {/* Radio Button */}
                  <View style={[styles.radio, isSelected && styles.radioSelected]}>
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* PIN Entry (shown when Admin or Resident selected) */}
            {(selectedMode === 'Admin' || selectedMode === 'Resident') && (
              <View style={styles.pinContainer}>
                <Text style={styles.pinLabel}>
                  {selectedMode === 'Admin' ? 'Enter Admin PIN' : 'Enter Resident PIN'}
                </Text>
                <TextInput
                  style={[styles.pinInput, pinError && styles.pinInputError]}
                  value={pin}
                  onChangeText={(text) => {
                    setPin(text);
                    setPinError('');
                  }}
                  placeholder="Enter 4-digit PIN"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={4}
                  autoFocus
                />
                {pinError && (
                  <Text style={styles.errorText}>{pinError}</Text>
                )}
                <Text style={styles.pinHint}>
                  {selectedMode === 'Admin'
                    ? 'Default Admin PIN is 0000. You can change it in Settings.'
                    : 'Default Resident PIN is 1111.'}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Button
              title="Cancel"
              onPress={onDismiss}
              variant="outlined"
              style={styles.cancelButton}
            />
            <Button
              title={isLoading ? 'Switching...' : 'Confirm'}
              onPress={handleConfirm}
              variant="primary"
              disabled={isLoading || (selectedMode === currentMode)}
              loading={isLoading}
              style={styles.confirmButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  dialog: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
    ...theme.shadows.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...theme.textStyles.h3,
    color: theme.colors.textPrimary,
  },
  content: {
    padding: theme.spacing.lg,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  modeCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  modeContent: {
    flex: 1,
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  modeName: {
    ...theme.textStyles.h4,
    color: theme.colors.textPrimary,
    marginRight: theme.spacing.sm,
  },
  currentBadge: {
    backgroundColor: theme.colors.success,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  currentBadgeText: {
    ...theme.textStyles.caption,
    color: theme.colors.white,
    fontSize: 10,
  },
  modeDescription: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    lineHeight: 16,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  },
  radioSelected: {
    borderColor: theme.colors.primary,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  pinContainer: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
  },
  pinLabel: {
    ...theme.textStyles.body2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
    fontFamily: theme.fontFamily.medium,
  },
  pinInput: {
    ...theme.textStyles.body1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
    textAlign: 'center',
    fontSize: 24,
    letterSpacing: 8,
  },
  pinInputError: {
    borderColor: theme.colors.error,
  },
  errorText: {
    ...theme.textStyles.caption,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
  pinHint: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    padding: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: theme.spacing.md,
  },
  cancelButton: {
    flex: 1,
  },
  confirmButton: {
    flex: 1,
  },
});

/**
 * Usage Example in SettingsScreen or HomeScreen:
 * 
 * import { ModeSelectorDialog } from '../components/ModeSelectorDialog';
 * import { useModeContext } from '../context/ModeContext';
 * 
 * const MyScreen = () => {
 *   const { currentMode, setMode } = useModeContext();
 *   const [showModeDialog, setShowModeDialog] = useState(false);
 * 
 *   const handleModeSelect = async (mode: UserMode) => {
 *     const success = await setMode(mode, pin);
 *     if (success) {
 *       Alert.alert('Success', `Switched to ${mode} mode`);
 *       setShowModeDialog(false);
 *     } else {
 *       Alert.alert('Error', 'Invalid PIN or failed to switch mode');
 *     }
 *   };
 * 
 *   return (
 *     <>
 *       <Button title="Change Mode" onPress={() => setShowModeDialog(true)} />
 *       
 *       <ModeSelectorDialog
 *         visible={showModeDialog}
 *         currentMode={currentMode}
 *         onDismiss={() => setShowModeDialog(false)}
 *         onModeSelect={handleModeSelect}
 *       />
 *     </>
 *   );
 * };
 */

