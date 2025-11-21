/**
 * Feature Guard Component
 * Higher-Order Component for protecting features based on user mode
 */

import React, { useEffect, useState, ReactNode } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Feature, UserMode } from '../types/modes';
import { useModeContext } from '../context/ModeContext';
import { theme } from '../theme';

interface FeatureGuardProps {
  /**
   * Feature to check access for
   */
  feature: Feature;
  
  /**
   * Optional mode override (for testing)
   */
  mode?: UserMode;
  
  /**
   * Content to render if access granted
   */
  children: ReactNode;
  
  /**
   * Optional fallback to render if access denied
   * If not provided, renders null
   */
  fallback?: ReactNode;
  
  /**
   * Optional loading component
   */
  loadingComponent?: ReactNode;
}

/**
 * Feature Guard Component
 * Conditionally renders children based on feature access
 * 
 * @example
 * // Simple usage - hide if no access
 * <FeatureGuard feature={Feature.ADD_VISITOR}>
 *   <Button title="Add Visitor" />
 * </FeatureGuard>
 * 
 * @example
 * // With fallback message
 * <FeatureGuard 
 *   feature={Feature.EXPORT_DATA}
 *   fallback={<Text>Admin access required</Text>}
 * >
 *   <ExportButton />
 * </FeatureGuard>
 * 
 * @example
 * // With mode override for testing
 * <FeatureGuard feature={Feature.DELETE_VEHICLE} mode="Admin">
 *   <DeleteButton />
 * </FeatureGuard>
 */
export const FeatureGuard: React.FC<FeatureGuardProps> = ({
  feature,
  mode,
  children,
  fallback = null,
  loadingComponent,
}) => {
  const { hasFeatureAccess: checkAccess, currentMode } = useModeContext();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    checkPermission();
  }, [feature, mode, currentMode]);

  const checkPermission = async () => {
    try {
      // Use provided mode or current mode from context
      const modeToCheck = mode || currentMode;
      
      // Check if feature is accessible
      const access = checkAccess(feature);
      setHasAccess(access);
    } catch (error) {
      console.error('❌ Error checking feature access:', error);
      setHasAccess(false);
    }
  };

  // Loading state
  if (hasAccess === null) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }

  // Access granted - render children
  if (hasAccess) {
    return <>{children}</>;
  }

  // Access denied - render fallback or null
  return <>{fallback}</>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    padding: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/**
 * Usage Examples:
 * 
 * // 1. Hide button if no access
 * <FeatureGuard feature={Feature.ADD_VISITOR}>
 *   <Button title="Add Visitor" onPress={handleAddVisitor} />
 * </FeatureGuard>
 * 
 * // 2. Show message if no access
 * <FeatureGuard 
 *   feature={Feature.EXPORT_DATA}
 *   fallback={
 *     <View style={styles.noAccess}>
 *       <Icon name="lock" size={24} color={theme.colors.textSecondary} />
 *       <Text>Admin access required to export data</Text>
 *     </View>
 *   }
 * >
 *   <ExportSection />
 * </FeatureGuard>
 * 
 * // 3. Protect entire screen sections
 * <FeatureGuard feature={Feature.VIEW_VISITOR_HISTORY}>
 *   <View>
 *     <Text style={styles.sectionTitle}>Visitor History</Text>
 *     <VisitorHistoryList />
 *   </View>
 * </FeatureGuard>
 * 
 * // 4. Protect navigation items
 * <FeatureGuard feature={Feature.CHANGE_SETTINGS}>
 *   <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
 *     <Text>Settings</Text>
 *   </TouchableOpacity>
 * </FeatureGuard>
 * 
 * // 5. Multiple features (use multiple guards)
 * <FeatureGuard feature={Feature.ADD_VISITOR}>
 *   <FeatureGuard feature={Feature.DELETE_VISITOR}>
 *     <VisitorManagementPanel />
 *   </FeatureGuard>
 * </FeatureGuard>
 * 
 * // 6. Custom loading component
 * <FeatureGuard 
 *   feature={Feature.VIEW_ADVANCED_ANALYTICS}
 *   loadingComponent={<Skeleton />}
 * >
 *   <AnalyticsDashboard />
 * </FeatureGuard>
 */

