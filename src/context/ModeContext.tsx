/**
 * Mode Context
 * Global state management for user mode and permissions
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserMode, Feature } from '../types/modes';
import {
  getCurrentMode,
  setCurrentMode,
  hasFeatureAccess,
  switchMode as switchModeService,
  getModeInfo,
  getAvailableFeatures,
} from '../services/modeService';

/**
 * Mode Context Type
 */
interface ModeContextType {
  currentMode: UserMode;
  setMode: (mode: UserMode, pin?: string) => Promise<boolean>;
  hasFeatureAccess: (feature: Feature) => boolean;
  getAvailableFeatures: () => Feature[];
  isLoading: boolean;
  refreshMode: () => Promise<void>;
}

/**
 * Create Mode Context
 */
const ModeContext = createContext<ModeContextType | undefined>(undefined);

/**
 * Mode Provider Props
 */
interface ModeProviderProps {
  children: ReactNode;
}

/**
 * Mode Provider Component
 * Provides mode state and functions to the entire app
 */
export const ModeProvider: React.FC<ModeProviderProps> = ({ children }) => {
  const [currentMode, setCurrentModeState] = useState<UserMode>('Resident');
  const [availableFeatures, setAvailableFeatures] = useState<Feature[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Load mode from storage on mount
   */
  useEffect(() => {
    loadMode();
  }, []);

  /**
   * Load current mode from AsyncStorage
   */
  const loadMode = async () => {
    try {
      setIsLoading(true);
      const mode = await getCurrentMode();
      setCurrentModeState(mode);
      
      // Load available features for this mode
      const features = await getAvailableFeatures(mode);
      setAvailableFeatures(features);
      
      console.log(`✅ Mode loaded: ${mode}`);
    } catch (error) {
      console.error('❌ Error loading mode:', error);
      // Default to Resident on error
      setCurrentModeState('Resident');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Switch to a new mode
   * Requires PIN for Admin mode
   */
  const setMode = async (mode: UserMode, pin?: string): Promise<boolean> => {
    try {
      const success = await switchModeService(mode, pin);
      
      if (success) {
        setCurrentModeState(mode);
        
        // Update available features
        const features = await getAvailableFeatures(mode);
        setAvailableFeatures(features);
        
        console.log(`✅ Mode switched to: ${mode}`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('❌ Error switching mode:', error);
      return false;
    }
  };

  /**
   * Check if current mode has access to a feature
   * Uses cached features for performance
   */
  const checkFeatureAccess = (feature: Feature): boolean => {
    return availableFeatures.includes(feature);
  };

  /**
   * Get available features for current mode
   * Returns cached features
   */
  const getCurrentFeatures = (): Feature[] => {
    return availableFeatures;
  };

  /**
   * Refresh mode from storage
   * Useful after external mode changes
   */
  const refreshMode = async (): Promise<void> => {
    await loadMode();
  };

  /**
   * Context value
   */
  const value: ModeContextType = {
    currentMode,
    setMode,
    hasFeatureAccess: checkFeatureAccess,
    getAvailableFeatures: getCurrentFeatures,
    isLoading,
    refreshMode,
  };

  return (
    <ModeContext.Provider value={value}>
      {children}
    </ModeContext.Provider>
  );
};

/**
 * Custom hook to use Mode Context
 * Throws error if used outside ModeProvider
 */
export const useModeContext = (): ModeContextType => {
  const context = useContext(ModeContext);
  
  if (context === undefined) {
    throw new Error('useModeContext must be used within a ModeProvider');
  }
  
  return context;
};

/**
 * Usage Example:
 * 
 * // In App.tsx:
 * import { ModeProvider } from './context/ModeContext';
 * 
 * <ModeProvider>
 *   <NavigationContainer>
 *     <AppNavigator />
 *   </NavigationContainer>
 * </ModeProvider>
 * 
 * // In any component:
 * import { useModeContext } from '../context/ModeContext';
 * import { Feature } from '../types/modes';
 * 
 * const MyComponent = () => {
 *   const { currentMode, hasFeatureAccess, setMode } = useModeContext();
 *   
 *   if (hasFeatureAccess(Feature.ADD_VISITOR)) {
 *     return <Button title="Add Visitor" />;
 *   }
 *   
 *   return null;
 * };
 */

