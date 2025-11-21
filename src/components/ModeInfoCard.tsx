/**
 * Mode Info Card Component
 * Displays detailed information about a user mode
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { UserMode, MODE_CONFIGS, FEATURE_NAMES } from '../types/modes';

interface ModeInfoCardProps {
  mode: UserMode;
  showFeatures?: boolean;
  compact?: boolean;
}

/**
 * Mode Info Card Component
 * Shows mode icon, name, description, and available features
 */
export const ModeInfoCard: React.FC<ModeInfoCardProps> = ({
  mode,
  showFeatures = true,
  compact = false,
}) => {
  const config = MODE_CONFIGS[mode];

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      {/* Header with Icon and Name */}
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: config.color + '20' }]}>
          <Icon name={config.icon} size={compact ? 32 : 48} color={config.color} />
        </View>
        
        <View style={styles.headerText}>
          <Text style={styles.modeName}>{config.name}</Text>
          <Text style={styles.modeDescription}>{config.description}</Text>
        </View>
      </View>

      {/* Features List */}
      {showFeatures && !compact && (
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Available Features:</Text>
          
          <View style={styles.featuresList}>
            {config.features.map((feature, index) => (
              <View key={feature} style={styles.featureItem}>
                <Icon 
                  name="check-circle" 
                  size={16} 
                  color={config.color} 
                  style={styles.featureIcon}
                />
                <Text style={styles.featureText}>
                  {FEATURE_NAMES[feature]}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Feature Count (compact mode) */}
      {showFeatures && compact && (
        <View style={styles.featureCount}>
          <Icon name="check-circle" size={16} color={config.color} />
          <Text style={styles.featureCountText}>
            {config.features.length} features
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  cardCompact: {
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  headerText: {
    flex: 1,
  },
  modeName: {
    ...theme.textStyles.h3,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  modeDescription: {
    ...theme.textStyles.body2,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  featuresContainer: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  featuresTitle: {
    ...theme.textStyles.body1,
    fontFamily: theme.fontFamily.medium,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  featuresList: {
    gap: theme.spacing.xs,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  featureIcon: {
    marginRight: theme.spacing.sm,
  },
  featureText: {
    ...theme.textStyles.body2,
    color: theme.colors.textPrimary,
    flex: 1,
  },
  featureCount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  featureCountText: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
});

/**
 * Usage Examples:
 * 
 * // 1. In SettingsScreen - show current mode
 * import { ModeInfoCard } from '../components/ModeInfoCard';
 * import { useModeContext } from '../context/ModeContext';
 * 
 * const SettingsScreen = () => {
 *   const { currentMode } = useModeContext();
 *   
 *   return (
 *     <ScrollView>
 *       <Text style={styles.sectionTitle}>Current Mode</Text>
 *       <ModeInfoCard mode={currentMode} />
 *     </ScrollView>
 *   );
 * };
 * 
 * // 2. In ModeSelectorDialog - explain each mode
 * const modes: UserMode[] = ['Resident', 'Security', 'Admin'];
 * 
 * {modes.map(mode => (
 *   <ModeInfoCard 
 *     key={mode} 
 *     mode={mode} 
 *     compact={true}
 *     showFeatures={false}
 *   />
 * ))}
 * 
 * // 3. In Onboarding - show all modes
 * <ScrollView>
 *   <Text style={styles.title}>Choose Your Mode</Text>
 *   <ModeInfoCard mode="Resident" />
 *   <ModeInfoCard mode="Security" />
 *   <ModeInfoCard mode="Admin" />
 * </ScrollView>
 * 
 * // 4. Compact version in a list
 * <ModeInfoCard mode="Security" compact={true} />
 */

