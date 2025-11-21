/**
 * Import Data Screen
 * UI for importing data from Excel format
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
import DocumentPicker from '@react-native-documents/picker';
import { validateImportFile, importFromExcel } from '../services/database/importService';
import type { ImportMode, ValidationResult, ImportResult } from '../types/importExport';
import { theme } from '../theme';

const ImportDataScreen: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [selectedMode, setSelectedMode] = useState<ImportMode>('Merge');
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const modeOptions: { value: ImportMode; label: string; description: string; icon: string; warning?: boolean }[] = [
    {
      value: 'Merge',
      label: 'Merge (Recommended)',
      description: 'Add new records and update existing ones',
      icon: 'merge',
    },
    {
      value: 'Append',
      label: 'Append Only',
      description: 'Only add new records, skip existing ones',
      icon: 'plus-circle',
    },
    {
      value: 'Replace',
      label: 'Replace All (Dangerous)',
      description: 'Delete all existing data and import fresh',
      icon: 'alert-circle',
      warning: true,
    },
  ];

  const handleSelectFile = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.xlsx, DocumentPicker.types.xls],
      });

      if (result) {
        // In v8, result is a single object, not an array
        const file = Array.isArray(result) ? result[0] : result;
        setSelectedFile(file);
        setValidationResult(null);
        setImportResult(null);

        // Auto-validate the file
        await handleValidate(file.uri);
      }
    } catch (error: any) {
      if (!DocumentPicker.isCancel(error)) {
        console.error('❌ File picker error:', error);
        Alert.alert('Error', 'Failed to select file. Please try again.');
      }
    }
  };

  const handleValidate = async (filePath: string) => {
    try {
      setValidating(true);
      const result = await validateImportFile(filePath);
      setValidationResult(result);
      setValidating(false);

      if (!result.isValid) {
        Alert.alert(
          'Validation Failed',
          `Found ${result.errors.length} error(s). Please fix the errors in your file and try again.`,
          [{ text: 'OK' }]
        );
      } else if (result.warnings.length > 0) {
        Alert.alert(
          'Validation Warnings',
          `Found ${result.warnings.length} warning(s). You can proceed with import, but please review the warnings.`,
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error('❌ Validation error:', error);
      setValidating(false);
      Alert.alert('Validation Error', error.message || 'Failed to validate file.');
    }
  };

  const handleImport = async () => {
    if (!selectedFile || !validationResult || !validationResult.isValid) {
      Alert.alert('Error', 'Please select a valid file first.');
      return;
    }

    // Show confirmation for Replace mode
    if (selectedMode === 'Replace') {
      Alert.alert(
        'WARNING: Replace All Data',
        'This will permanently delete ALL existing data and replace it with the imported data. A backup will be created automatically.\n\nAre you sure you want to continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Yes, Replace All',
            style: 'destructive',
            onPress: () => performImport(),
          },
        ]
      );
      return;
    }

    performImport();
  };

  const performImport = async () => {
    try {
      setLoading(true);
      setProgress(0);
      setProgressMessage('Starting import...');
      setImportResult(null);

      const result = await importFromExcel(selectedFile.uri, selectedMode, (prog, msg) => {
        setProgress(prog);
        setProgressMessage(msg);
      });

      setImportResult(result);
      setLoading(false);

      if (result.success) {
        Alert.alert(
          'Import Successful!',
          `Imported: ${result.imported}\nUpdated: ${result.updated}\nSkipped: ${result.skipped}\nFailed: ${result.failed}`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Import Failed',
          'Import failed. All changes have been rolled back.',
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error('❌ Import error:', error);
      setLoading(false);
      Alert.alert('Import Failed', error.message || 'Failed to import data. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="database-import" size={48} color={theme.colors.primary} />
          <Text style={styles.title}>Import Data</Text>
          <Text style={styles.subtitle}>
            Import data from Excel file to restore or migrate your ParkConnect+ data
          </Text>
        </View>

        {/* File Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Step 1: Select File</Text>
          <TouchableOpacity
            style={styles.filePickerButton}
            onPress={handleSelectFile}
            disabled={loading || validating}
          >
            <Icon name="file-excel" size={32} color={theme.colors.primary} />
            <Text style={styles.filePickerText}>
              {selectedFile ? selectedFile.name : 'Select Excel File (.xlsx)'}
            </Text>
            <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {selectedFile && (
            <View style={styles.fileInfo}>
              <Icon name="check-circle" size={20} color={theme.colors.success} />
              <Text style={styles.fileInfoText}>
                {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
              </Text>
            </View>
          )}
        </View>

        {/* Validation Results */}
        {validating && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Validating...</Text>
            <View style={styles.validationLoading}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.validationLoadingText}>Validating import file...</Text>
            </View>
          </View>
        )}

        {validationResult && !validating && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Step 2: Validation Results</Text>
            <View style={styles.validationCard}>
              {/* Summary */}
              <View style={styles.validationSummary}>
                <Icon
                  name={validationResult.isValid ? 'check-circle' : 'alert-circle'}
                  size={32}
                  color={validationResult.isValid ? theme.colors.success : theme.colors.error}
                />
                <Text
                  style={[
                    styles.validationStatus,
                    { color: validationResult.isValid ? theme.colors.success : theme.colors.error },
                  ]}
                >
                  {validationResult.isValid ? 'Validation Passed' : 'Validation Failed'}
                </Text>
              </View>

              {/* Record Counts */}
              <View style={styles.recordCounts}>
                {validationResult.recordCounts.residents !== undefined && (
                  <View style={styles.recordCount}>
                    <Icon name="account-group" size={20} color={theme.colors.textSecondary} />
                    <Text style={styles.recordCountText}>
                      {validationResult.recordCounts.residents} Residents
                    </Text>
                  </View>
                )}
                {validationResult.recordCounts.vehicles !== undefined && (
                  <View style={styles.recordCount}>
                    <Icon name="car-multiple" size={20} color={theme.colors.textSecondary} />
                    <Text style={styles.recordCountText}>
                      {validationResult.recordCounts.vehicles} Vehicles
                    </Text>
                  </View>
                )}
                {validationResult.recordCounts.visitors !== undefined && (
                  <View style={styles.recordCount}>
                    <Icon name="account-clock" size={20} color={theme.colors.textSecondary} />
                    <Text style={styles.recordCountText}>
                      {validationResult.recordCounts.visitors} Visitors
                    </Text>
                  </View>
                )}
                {validationResult.recordCounts.staff !== undefined && (
                  <View style={styles.recordCount}>
                    <Icon name="account-hard-hat" size={20} color={theme.colors.textSecondary} />
                    <Text style={styles.recordCountText}>
                      {validationResult.recordCounts.staff} Staff
                    </Text>
                  </View>
                )}
              </View>

              {/* Errors */}
              {validationResult.errors.length > 0 && (
                <View style={styles.validationIssues}>
                  <Text style={styles.validationIssuesTitle}>
                    ❌ {validationResult.errors.length} Error(s)
                  </Text>
                  {validationResult.errors.slice(0, 5).map((error, index) => (
                    <Text key={index} style={styles.validationIssueText}>
                      • Row {error.row}: {error.message}
                    </Text>
                  ))}
                  {validationResult.errors.length > 5 && (
                    <Text style={styles.validationIssueText}>
                      ... and {validationResult.errors.length - 5} more errors
                    </Text>
                  )}
                </View>
              )}

              {/* Warnings */}
              {validationResult.warnings.length > 0 && (
                <View style={styles.validationIssues}>
                  <Text style={styles.validationIssuesTitle}>
                    ⚠️ {validationResult.warnings.length} Warning(s)
                  </Text>
                  {validationResult.warnings.slice(0, 3).map((warning, index) => (
                    <Text key={index} style={styles.validationIssueText}>
                      • Row {warning.row}: {warning.message}
                    </Text>
                  ))}
                  {validationResult.warnings.length > 3 && (
                    <Text style={styles.validationIssueText}>
                      ... and {validationResult.warnings.length - 3} more warnings
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>
        )}

        {/* Import Mode Selection */}
        {validationResult && validationResult.isValid && !loading && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Step 3: Select Import Mode</Text>
            {modeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.modeOption,
                  selectedMode === option.value && styles.modeOptionSelected,
                  option.warning && styles.modeOptionWarning,
                ]}
                onPress={() => setSelectedMode(option.value)}
              >
                <View style={styles.modeOptionLeft}>
                  <Icon
                    name={option.icon}
                    size={28}
                    color={
                      option.warning
                        ? theme.colors.error
                        : selectedMode === option.value
                        ? theme.colors.primary
                        : theme.colors.textSecondary
                    }
                  />
                  <View style={styles.modeOptionText}>
                    <Text
                      style={[
                        styles.modeOptionLabel,
                        selectedMode === option.value && styles.modeOptionLabelSelected,
                        option.warning && styles.modeOptionLabelWarning,
                      ]}
                    >
                      {option.label}
                    </Text>
                    <Text style={styles.modeOptionDescription}>{option.description}</Text>
                  </View>
                </View>
                <Icon
                  name={selectedMode === option.value ? 'radiobox-marked' : 'radiobox-blank'}
                  size={24}
                  color={selectedMode === option.value ? theme.colors.primary : theme.colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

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

        {/* Import Result */}
        {importResult && !loading && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Import Results</Text>
            <View style={styles.resultCard}>
              <View style={styles.resultRow}>
                <Icon name="check-circle" size={20} color={theme.colors.success} />
                <Text style={styles.resultText}>Imported: {importResult.imported}</Text>
              </View>
              <View style={styles.resultRow}>
                <Icon name="update" size={20} color={theme.colors.primary} />
                <Text style={styles.resultText}>Updated: {importResult.updated}</Text>
              </View>
              <View style={styles.resultRow}>
                <Icon name="skip-next" size={20} color={theme.colors.textSecondary} />
                <Text style={styles.resultText}>Skipped: {importResult.skipped}</Text>
              </View>
              {importResult.failed > 0 && (
                <View style={styles.resultRow}>
                  <Icon name="alert-circle" size={20} color={theme.colors.error} />
                  <Text style={styles.resultText}>Failed: {importResult.failed}</Text>
                </View>
              )}
              {importResult.backupPath && (
                <View style={styles.resultRow}>
                  <Icon name="backup-restore" size={20} color={theme.colors.primary} />
                  <Text style={styles.resultText}>Backup created</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Import Button */}
        {validationResult && validationResult.isValid && !loading && !importResult && (
          <TouchableOpacity
            style={styles.importButton}
            onPress={handleImport}
            activeOpacity={0.7}
          >
            <Icon name="upload" size={24} color={theme.colors.white} />
            <Text style={styles.importButtonText}>Import Data</Text>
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
  filePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
    ...theme.shadows.sm,
  },
  filePickerText: {
    ...theme.textStyles.body1,
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.successLight,
    borderRadius: theme.borderRadius.md,
  },
  fileInfoText: {
    ...theme.textStyles.caption,
    marginLeft: theme.spacing.sm,
    color: theme.colors.success,
  },
  validationLoading: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  validationLoadingText: {
    ...theme.textStyles.body1,
    marginTop: theme.spacing.md,
    color: theme.colors.textSecondary,
  },
  validationCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  validationSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  validationStatus: {
    ...theme.textStyles.h3,
    marginLeft: theme.spacing.md,
  },
  recordCounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  recordCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  recordCountText: {
    ...theme.textStyles.body1,
  },
  validationIssues: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
  },
  validationIssuesTitle: {
    ...theme.textStyles.h4,
    marginBottom: theme.spacing.sm,
  },
  validationIssueText: {
    ...theme.textStyles.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  modeOption: {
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
  modeOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  modeOptionWarning: {
    borderColor: theme.colors.error,
  },
  modeOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: theme.spacing.md,
  },
  modeOptionText: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  modeOptionLabel: {
    ...theme.textStyles.h4,
    marginBottom: theme.spacing.xs,
  },
  modeOptionLabelSelected: {
    color: theme.colors.primary,
  },
  modeOptionLabelWarning: {
    color: theme.colors.error,
  },
  modeOptionDescription: {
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
  resultCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  resultText: {
    ...theme.textStyles.body1,
  },
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
    gap: theme.spacing.sm,
  },
  importButtonText: {
    ...theme.textStyles.button,
    color: theme.colors.white,
  },
});

export default ImportDataScreen;
