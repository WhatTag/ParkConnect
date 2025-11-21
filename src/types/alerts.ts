/**
 * Alert Types
 * Defines visitor alert types and structures
 */

import type { Vehicle } from './index';

/**
 * Alert Type
 */
export type AlertType = 'overstay' | 'frequent' | 'late_night';

/**
 * Alert Severity
 */
export type AlertSeverity = 'low' | 'medium' | 'high';

/**
 * Visitor Alert
 */
export interface VisitorAlert {
  id: string;
  type: AlertType;
  vehicle: Vehicle;
  message: string;
  timestamp: string;
  severity: AlertSeverity;
  visitId?: number;
  entryTime?: string;
  duration?: number; // in hours
  visitCount?: number;
}

/**
 * Alert Configuration
 */
export interface AlertConfig {
  overstayThreshold: number; // hours
  frequentVisitorThreshold: number; // visits per month
  lateNightHour: number; // 24-hour format
}

/**
 * Default Alert Configuration
 */
export const DEFAULT_ALERT_CONFIG: AlertConfig = {
  overstayThreshold: 8,
  frequentVisitorThreshold: 10,
  lateNightHour: 22,
};

