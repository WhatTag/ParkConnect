/**
 * Export Data Screen
 * UI for exporting data to Excel format
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Share from 'react-native-share';
import { exportToExcel } from '../services/database/exportService';
import type { ExportScope } from '../types/importExport';
import { theme } from '../theme';

const ExportDataScreen: React.FC = () => {
  const [selectedScope, setSelectedScope] = useState<ExportScope>('Full');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [exportedFilePath, setExportedFilePath] = useState<string | null>(null);

  const scopeOptions: { value: ExportScope; label: string; description: string; icon: string }[] = [
    {
      value: 'Full',
      label: 'Full Export (Recommended)',
      description: 'All data including residents, vehicles, visitors, staff, and property structure',
      icon: 'database-export',
    },
    {
      value: 'Residents',
      label: 'Residents Only',
      description: 'Only occupied units with resident information',
      icon: 'account-group',
    },
    {
      value: 'Vehicles',
      label: 'Vehicles Only',
      description: 'All registered vehicles with owner information',
      icon: 'car-multiple',
    },
    {
      value: 'Visitors',
      label: 'Visitors Only',
      description: 'Visitor records with check-in/check-out times',
      icon: 'account-clock',
    },
    {
      value: 'Staff',
      label: 'Staff Only',
      description: 'Staff members and their assigned areas',
      icon: 'account-hard-hat',
    },
  ];

  const handleExport = async () => {
    try {
      setLoading(true);
      setProgress(0);
      setProgressMessage('Starting export...');
      setExportedFilePath(null);

      const filePath = await exportToExcel(selectedScope, (prog, msg) => {
        setProgress(prog);
        setProgressMessage(msg);
      });

      setExportedFilePath(filePath);
      setLoading(false);

      Alert.alert(
        'Export Successful!',
        `Data exported successfully to:\n${filePath}`,
        [
          { text: 'Done', style: 'cancel' },
          { text: 'Share File', onPress: () => handleShare(filePath) },
        ]
      );
    } catch (error: any) {
      console.error('❌ Export error:', error);
      setLoading(false);
      Alert.alert('Export Failed', error.message || 'Failed to export data. Please try again.');
    }
  };

  const handleShare = async (filePath: string) => {
    try {
      await Share.open({
        url: `file://${filePath}`,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        title: 'Share ParkConnect Export',
      });
    } catch (error: any) {
      if (error.message !== 'User did not share') {
        console.error('❌ Share error:', error);
        Alert.alert('Share Failed', 'Failed to share file. Please try again.');
      }
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="database-export" size={48} color={theme.colors.primary} />
          <Text style={styles.title}>Export Data</Text>
          <Text style={styles.subtitle}>
            Export your ParkConnect+ data to Excel format for backup or migration
          </Text>
        </View>

        {/* Scope Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Export Scope</Text>
          {scopeOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.scopeOption,
                selectedScope === option.value && styles.scopeOptionSelected,
              ]}
              onPress={() => setSelectedScope(option.value)}
              disabled={loading}
            >
              <View style={styles.scopeOptionLeft}>
                <Icon
                  name={option.icon}
                  size={32}
                  color={selectedScope === option.value ? theme.colors.primary : theme.colors.textSecondary}
                />
                <View style={styles.scopeOptionText}>
                  <Text
                    style={[
                      styles.scopeOptionLabel,
                      selectedScope === option.value && styles.scopeOptionLabelSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={styles.scopeOptionDescription}>{option.description}</Text>
                </View>
              </View>
              <Icon
                name={selectedScope === option.value ? 'radiobox-marked' : 'radiobox-blank'}
                size={24}
                color={selectedScope === option.value ? theme.colors.primary : theme.colors.border}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Progress Indicator */}
        {loading && (
          <View style={styles.progressSection}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.progressText}>{progressMessage}</Text>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressPercentage}>{Math.round(progress)}%</Text>
          </View>
        )}

        {/* Export Button */}
        {!loading && (
          <TouchableOpacity
            style={styles.exportButton}
            onPress={handleExport}
            activeOpacity={0.7}
          >
            <Icon name="download" size={24} color={theme.colors.white} />
            <Text style={styles.exportButtonText}>Export Data</Text>
          </TouchableOpacity>
        )}

        {/* Share Button (shown after export) */}
        {!loading && exportedFilePath && (
          <TouchableOpacity
            style={styles.shareButton}
            onPress={() => handleShare(exportedFilePath)}
            activeOpacity={0.7}
          >
            <Icon name="share-variant" size={24} color={theme.colors.primary} />
            <Text style={styles.shareButtonText}>Share Exported File</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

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
    paddingBottom: 120,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    ...theme.textStyles.h1,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.textStyles.body1,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    ...theme.textStyles.h3,
    marginBottom: theme.spacing.md,
  },
  scopeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  scopeOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  scopeOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: theme.spacing.md,
  },
  scopeOptionText: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  scopeOptionLabel: {
    ...theme.textStyles.h4,
    marginBottom: theme.spacing.xs,
  },
  scopeOptionLabelSelected: {
    color: theme.colors.primary,
  },
  scopeOptionDescription: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
  },
  progressSection: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.md,
  },
  progressText: {
    ...theme.textStyles.body1,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.md,
    color: theme.colors.textSecondary,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  progressPercentage: {
    ...theme.textStyles.h3,
    color: theme.colors.primary,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
    gap: theme.spacing.sm,
  },
  exportButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginTop: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    gap: theme.spacing.sm,
  },
  shareButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.primary,
  },
});

export default ExportDataScreen;

