/**
 * Home Screen - Main dashboard
 * Quick actions and statistics
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  BackHandler,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../theme';
import type { HomeScreenNavigationProp } from '../navigation/types';
import { getVehicleStats } from '../services/database';
import type { VehicleStats } from '../types';
import { useModeContext } from '../context/ModeContext';
import { Feature, MODE_CONFIGS } from '../types/modes';
import { ModeSelectorDialog } from '../components/ModeSelectorDialog';
import { AlertBadge } from '../components/AlertBadge';
import { getAlertCounts } from '../services/visitorAlertService';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { currentMode, hasFeatureAccess, setMode } = useModeContext();
  const [stats, setStats] = useState<VehicleStats>({
    totalVehicles: 0,
    totalOwners: 0,
    totalVisitors: 0,
    activeVisitors: 0,
    twoWheelers: 0,
    fourWheelers: 0,
  });
  const [showModeDialog, setShowModeDialog] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  // Load statistics and alerts when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadStats();
      loadAlerts();
    }, [])
  );

  // Handle Android back button - show exit confirmation
  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        Alert.alert(
          'Exit App',
          'Are you sure you want to exit ParkConnect+?',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => null },
            { text: 'Exit', onPress: () => BackHandler.exitApp() },
          ],
          { cancelable: true }
        );
        return true; // Prevent default back behavior
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );

      return () => backHandler.remove();
    }, [])
  );

  const loadStats = async () => {
    try {
      const vehicleStats = await getVehicleStats();
      setStats(vehicleStats);
    } catch (error) {
      console.error('❌ Error loading stats:', error);
    }
  };

  const loadAlerts = async () => {
    try {
      const counts = await getAlertCounts();
      setAlertCount(counts.total);
    } catch (error) {
      console.error('❌ Error loading alerts:', error);
    }
  };

  const handleModeChange = async (newMode: any, pin?: string) => {
    const success = await setMode(newMode, pin);
    if (success) {
      setShowModeDialog(false);
      Alert.alert('Success', `Switched to ${newMode} mode`);
      loadStats(); // Reload stats after mode change
    } else {
      Alert.alert('Error', 'Invalid PIN or failed to switch mode');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.colors.primaryGradientStart}
      />

      {/* Gradient Header */}
      <LinearGradient
        colors={[theme.colors.primaryGradientStart, theme.colors.primaryGradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.appTitle}>ParkConnect+</Text>
            <TouchableOpacity
              style={styles.modeBadge}
              onPress={() => setShowModeDialog(true)}
              activeOpacity={0.7}
            >
              <Icon
                name={MODE_CONFIGS[currentMode].icon}
                size={16}
                color={theme.colors.white}
              />
              <Text style={styles.modeText}>{currentMode} Mode</Text>
              <Icon name="chevron-down" size={16} color={theme.colors.white} />
            </TouchableOpacity>
          </View>

          {hasFeatureAccess(Feature.VIEW_VISITOR_ALERTS) && (
            <TouchableOpacity
              onPress={() => navigation.navigate('Alerts')}
              style={styles.notificationButton}
            >
              <Icon name="bell-outline" size={24} color={theme.colors.white} />
              {alertCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {alertCount > 9 ? '9+' : alertCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Statistics Card - Horizontal Layout */}
        <View style={styles.statsCard}>
          <StatItem label="Vehicles" value={stats.totalVehicles} />
          <View style={styles.statDivider} />
          <StatItem label="Active" value={stats.activeVisitors} />
          <View style={styles.statDivider} />
          <StatItem label="Residents" value={stats.totalOwners} />
          <View style={styles.statDivider} />
          <StatItem label="Visitors" value={stats.totalVisitors} />
        </View>

        {/* Quick Actions - Card Grid */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {hasFeatureAccess(Feature.SCAN_VEHICLE) && (
            <QuickActionCard
              icon="qrcode-scan"
              title="Scan Plate"
              onPress={() => navigation.navigate('Scan')}
              backgroundColor={theme.colors.scanActionBg}
              iconColor={theme.colors.primary}
            />
          )}

          {hasFeatureAccess(Feature.VIEW_DIRECTORY) && (
            <QuickActionCard
              icon="book-open-variant"
              title="Directory"
              onPress={() => navigation.navigate('Directory')}
              backgroundColor={theme.colors.directoryActionBg}
              iconColor={theme.colors.secondary}
            />
          )}

          {hasFeatureAccess(Feature.VIEW_VISITORS) && (
            <QuickActionCard
              icon="account-clock"
              title="Visitors"
              onPress={() => navigation.navigate('Visitor')}
              backgroundColor={theme.colors.visitorsActionBg}
              iconColor={theme.colors.warning}
            />
          )}
        </View>

        {/* Additional Actions - List Style */}
        <Text style={styles.sectionTitle}>More Actions</Text>

        {/* Security Mode: Prioritize most-used actions */}
        {currentMode === 'Security' ? (
          <>
            {/* Priority 1: Add New Vehicle (most common task for security) */}
            {hasFeatureAccess(Feature.ADD_VEHICLE_OWN) && (
              <ActionButton
                icon="car-plus"
                title="Add New Vehicle"
                subtitle="Manually add vehicle details"
                onPress={() => navigation.navigate('AddVehicle', { mode: 'add' })}
                color={theme.colors.info}
              />
            )}

            {/* Priority 2: Visitor Alerts (second most important) */}
            {hasFeatureAccess(Feature.VIEW_VISITOR_ALERTS) && (
              <ActionButton
                icon="bell-alert"
                title="Visitor Alerts"
                subtitle="View overstay and security alerts"
                onPress={() => navigation.navigate('Alerts')}
                color={theme.colors.error}
              />
            )}

            {/* Property Layout and Resident Management hidden for Security mode */}
          </>
        ) : (
          <>
            {/* Admin/Resident Mode: Standard order */}
            {hasFeatureAccess(Feature.VIEW_VISITOR_ALERTS) && (
              <ActionButton
                icon="bell-alert"
                title="Visitor Alerts"
                subtitle="View overstay and security alerts"
                onPress={() => navigation.navigate('Alerts')}
                color={theme.colors.error}
              />
            )}

            {/* Property Layout - Admin/Resident only */}
            <ActionButton
              icon="office-building-outline"
              title="Property Layout"
              subtitle="View property structure and units"
              onPress={() => navigation.navigate('PropertyLayout')}
              color={theme.colors.info}
            />

            {/* Resident Management - Admin/Resident only */}
            <ActionButton
              icon="home-account"
              title="Resident Management"
              subtitle="Manage residents and their vehicles"
              onPress={() => navigation.navigate('ResidentList')}
              color={theme.colors.success}
            />

            {hasFeatureAccess(Feature.ADD_VEHICLE_OWN) && (
              <ActionButton
                icon="car-plus"
                title="Add New Vehicle"
                subtitle="Manually add vehicle details"
                onPress={() => navigation.navigate('AddVehicle', { mode: 'add' })}
                color={theme.colors.info}
              />
            )}
          </>
        )}

        {/* Data Export/Import - Admin Only */}
        {currentMode === 'Admin' && (
          <>
            <ActionButton
              icon="database-export"
              title="Export Data"
              subtitle="Backup data to Excel file"
              onPress={() => navigation.navigate('ExportData')}
              color={theme.colors.warning}
            />

            <ActionButton
              icon="database-import"
              title="Import Data"
              subtitle="Restore data from Excel file"
              onPress={() => navigation.navigate('ImportData')}
              color={theme.colors.info}
            />
          </>
        )}

        {/* Settings - Admin Only */}
        {currentMode === 'Admin' && (
          <ActionButton
            icon="cog"
            title="Settings"
            subtitle="App settings and preferences"
            onPress={() => navigation.navigate('Settings')}
            color={theme.colors.gray600}
          />
        )}
      </ScrollView>

      {/* Mode Selector Dialog */}
      <ModeSelectorDialog
        visible={showModeDialog}
        currentMode={currentMode}
        onDismiss={() => setShowModeDialog(false)}
        onModeSelect={handleModeChange}
      />
    </View>
  );
};

// Stat Item Component (Horizontal Layout)
const StatItem: React.FC<{
  label: string;
  value: number;
}> = ({ label, value }) => (
  <View style={styles.statItem}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// Quick Action Card Component (Circular Icon)
const QuickActionCard: React.FC<{
  icon: string;
  title: string;
  onPress: () => void;
  backgroundColor: string;
  iconColor: string;
}> = ({ icon, title, onPress, backgroundColor, iconColor }) => (
  <TouchableOpacity style={styles.quickActionCard} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.iconCircle, { backgroundColor }]}>
      <Icon name={icon} size={32} color={iconColor} />
    </View>
    <Text style={styles.quickActionLabel}>{title}</Text>
  </TouchableOpacity>
);

// Action Button Component
const ActionButton: React.FC<{
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  color: string;
}> = ({ icon, title, subtitle, onPress, color }) => (
  <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
      <Icon name={icon} size={28} color={color} />
    </View>
    <View style={styles.actionText}>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSubtitle}>{subtitle}</Text>
    </View>
    <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  appTitle: {
    fontSize: 24,
    fontFamily: theme.fontFamily.bold,
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.round,
    gap: 4,
    alignSelf: 'flex-start',
  },
  modeText: {
    fontSize: 12,
    fontFamily: theme.fontFamily.medium,
    color: theme.colors.white,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    fontSize: 10,
    fontFamily: theme.fontFamily.bold,
    color: theme.colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl + 16,
  },
  // Stats Card - Horizontal Layout
  statsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-around',
    ...theme.shadows.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontFamily: theme.fontFamily.bold,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: theme.fontFamily.regular,
    color: theme.colors.textSecondary,
    textTransform: 'capitalize',
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: theme.fontFamily.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  // Quick Actions Grid
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    ...theme.shadows.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  quickActionLabel: {
    fontSize: 14,
    fontFamily: theme.fontFamily.medium,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    ...theme.textStyles.subtitle1,
    marginBottom: theme.spacing.xs,
  },
  actionSubtitle: {
    ...theme.textStyles.body2,
  },
});

export default HomeScreen;

