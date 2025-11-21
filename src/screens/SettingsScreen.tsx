/**
 * Settings Screen - App settings and admin functions
 * Placeholder - Full implementation in Phase 6
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { getAllBuildings, getAllUnits } from '../services/database/propertyService';
import { forceSeedMasterData } from '../utils/initializeMasterData';
import type { SettingsScreenNavigationProp } from '../navigation/types';
import { useModeContext } from '../context/ModeContext';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsScreenNavigationProp>();
  const { currentMode } = useModeContext();
  const [masterDataStats, setMasterDataStats] = useState<{
    buildings: number;
    units: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  // Settings screen is Admin-only
  useEffect(() => {
    if (currentMode !== 'Admin') {
      Alert.alert(
        'Access Denied',
        'Settings screen is only accessible to Admin users.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  }, [currentMode]);

  useEffect(() => {
    loadMasterDataStats();
  }, []);

  const loadMasterDataStats = async () => {
    try {
      const buildings = await getAllBuildings();
      const units = await getAllUnits();
      setMasterDataStats({
        buildings: buildings.length,
        units: units.length,
      });
    } catch (error) {
      console.error('Error loading master data stats:', error);
    }
  };

  const handleViewMasterData = async () => {
    try {
      const buildings = await getAllBuildings();
      const units = await getAllUnits();

      const message = `Buildings: ${buildings.length}\nUnits: ${units.length}\n\n` +
        buildings.map(b => `${b.name} (${b.type})`).join('\n');

      Alert.alert('Master Data', message);
    } catch (error) {
      Alert.alert('Error', 'Failed to load master data');
    }
  };

  const handleReseedMasterData = () => {
    Alert.alert(
      'Re-seed Master Data',
      'This will re-populate the property master data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Re-seed',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await forceSeedMasterData();
              await loadMasterDataStats();
              Alert.alert('Success', 'Master data re-seeded successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to re-seed master data');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleExport = () => {
    Alert.alert('Export', 'Export functionality will be implemented in Phase 6');
  };

  const handleAdminPin = () => {
    navigation.navigate('ChangePin');
  };

  const handleAbout = () => {
    Alert.alert(
      'About ParkConnect+',
      'Version 1.0.0\n\nVehicle Management System for Residential Communities\n\nDeveloped with React Native'
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Admin Section */}
        <Text style={styles.sectionTitle}>Admin</Text>
        
        <SettingItem
          icon="shield-key"
          title="Admin PIN"
          subtitle="Set or change admin PIN"
          onPress={handleAdminPin}
        />

        <SettingItem
          icon="export"
          title="Export Data"
          subtitle="Export vehicles to CSV"
          onPress={handleExport}
        />

        {/* App Section */}
        <Text style={styles.sectionTitle}>App</Text>

        <SettingItem
          icon="information"
          title="About"
          subtitle="App version and info"
          onPress={handleAbout}
        />

        <SettingItem
          icon="help-circle"
          title="Help"
          subtitle="User guide and support"
          onPress={() => Alert.alert('Help', 'Help section coming soon')}
        />

        {/* Database Section */}
        <Text style={styles.sectionTitle}>Database</Text>

        <SettingItem
          icon="office-building"
          title="Master Data"
          subtitle={
            masterDataStats
              ? `${masterDataStats.buildings} buildings, ${masterDataStats.units} units`
              : 'View property master data'
          }
          onPress={handleViewMasterData}
        />

        <SettingItem
          icon="database-refresh"
          title="Re-seed Master Data"
          subtitle="Re-populate property data"
          onPress={handleReseedMasterData}
        />

        <SettingItem
          icon="database"
          title="Database Info"
          subtitle="View database statistics"
          onPress={() => Alert.alert('Database', 'Database info coming soon')}
        />

        <SettingItem
          icon="backup-restore"
          title="Backup & Restore"
          subtitle="Backup or restore data"
          onPress={() => Alert.alert('Backup', 'Backup feature coming soon')}
        />

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const SettingItem: React.FC<{
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}> = ({ icon, title, subtitle, onPress }) => (
  <TouchableOpacity style={styles.settingItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.settingIcon}>
      <Icon name={icon} size={24} color={theme.colors.primary} />
    </View>
    <View style={styles.settingContent}>
      <Text style={styles.settingTitle}>{title}</Text>
      <Text style={styles.settingSubtitle}>{subtitle}</Text>
    </View>
    <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl + 16, // Extra padding to ensure content is above navigation bar
  },
  sectionTitle: {
    ...theme.textStyles.overline,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    ...theme.textStyles.subtitle1,
    marginBottom: theme.spacing.xs,
  },
  settingSubtitle: {
    ...theme.textStyles.body2,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  loadingText: {
    ...theme.textStyles.body1,
    color: theme.colors.surface,
    marginTop: theme.spacing.md,
  },
});

export default SettingsScreen;

