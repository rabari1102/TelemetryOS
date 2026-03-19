export type AlertSeverity = 'info' | 'warning' | 'critical';
export interface TelemetryAlertEvent {
  alertId: string;
  tenantId: string;
  deviceId: string;
  ruleId: string;
  metric: string;
  triggeredValue: number;
  threshold: number;
  operator: string;
  severity: AlertSeverity;
  message: string;
  triggeredAt: number;
}
