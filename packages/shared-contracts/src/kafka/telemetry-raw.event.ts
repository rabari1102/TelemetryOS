export interface TelemetryRawEvent {
  eventId: string;
  tenantId: string;
  deviceId: string;
  metric: string;
  value: number;
  unit?: string;
  tags?: Record<string, string>;
  timestamp: number;
  receivedAt: number;
}
