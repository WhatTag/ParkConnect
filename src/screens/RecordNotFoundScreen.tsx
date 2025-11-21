/**
 * Record Not Found Screen - When scanned vehicle doesn't exist
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme';
import { Button } from '../components/common';
import type {
  RecordNotFoundScreenNavigationProp,
  RecordNotFoundScreenRouteProp,
} from '../navigation/types';

export const RecordNotFoundScreen: React.FC = () => {
  const navigation = useNavigation<RecordNotFoundScreenNavigationProp>();
  const route = useRoute<RecordNotFoundScreenRouteProp>();

  const scannedNumber = route.params?.scannedNumber || 'Unknown';

  const handleAddVehicle = () => {
    navigation.navigate('AddVehicle', {
      mode: 'add',
      scannedNumber,
    });
  };

  const handleScanAgain = () => {
    navigation.navigate('Scan');
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      {/* Icon */}
      <View style={styles.iconContainer}>
        <Icon name="car-off" size={100} color={theme.colors.error} />
      </View>

      {/* Title */}
      <Text style={styles.title}>Vehicle Not Found</Text>

      {/* Scanned Number */}
      <View style={styles.numberContainer}>
        <Text style={styles.numberLabel}>Scanned Number:</Text>
        <Text style={styles.numberValue}>{scannedNumber}</Text>
      </View>

      {/* Message */}
      <Text style={styles.message}>
        This vehicle is not registered in the system.{'\n'}
        Would you like to add it now?
      </Text>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="Add This Vehicle"
          icon="plus-circle"
          onPress={handleAddVehicle}
          variant="primary"
          fullWidth
        />

        <Button
          title="Scan Again"
          icon="camera"
          onPress={handleScanAgain}
          variant="outlined"
          fullWidth
        />

        <Button
          title="Go to Home"
          icon="home"
          onPress={handleGoHome}
          variant="text"
          fullWidth
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    ...theme.textStyles.h2,
    color: theme.colors.error,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  numberContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
    width: '100%',
    ...theme.shadows.md,
  },
  numberLabel: {
    ...theme.textStyles.caption,
    marginBottom: theme.spacing.xs,
  },
  numberValue: {
    ...theme.textStyles.h3,
    color: theme.colors.primary,
  },
  message: {
    ...theme.textStyles.body1,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 24,
  },
  actions: {
    width: '100%',
    gap: theme.spacing.md,
  },
});

export default RecordNotFoundScreen;

