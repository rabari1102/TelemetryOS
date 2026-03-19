import { Injectable, Logger } from '@nestjs/common';
import { TelemetryRawEvent, TelemetryAlertEvent, AlertSeverity } from '@telemetryos/shared-contracts';
import { v4 as uuid } from 'uuid';

export interface AlertRule {
  id: string; tenantId: string; deviceId?: string;
  metric: string; operator: '>'|'<'|'>='|'<='|'=='|'!=';
  threshold: number; severity: AlertSeverity; cooldownMinutes: number;
}

@Injectable()
export class RuleEngineService {
  private readonly logger = new Logger(RuleEngineService.name);

  evaluate(event: TelemetryRawEvent, rules: AlertRule[]): TelemetryAlertEvent[] {
    return rules
      .filter(r => r.tenantId === event.tenantId &&
                   (!r.deviceId || r.deviceId === event.deviceId) &&
                   r.metric === event.metric &&
                   this.check(event.value, r.operator, r.threshold))
      .map(r => ({
        alertId: uuid(), tenantId: event.tenantId, deviceId: event.deviceId,
        ruleId: r.id, metric: event.metric, triggeredValue: event.value,
        threshold: r.threshold, operator: r.operator, severity: r.severity,
        message: `${event.metric} is ${event.value} (threshold: ${r.operator} ${r.threshold})`,
        triggeredAt: Date.now(),
      }));
  }

  private check(value: number, op: string, threshold: number): boolean {
    switch (op) {
      case '>':  return value > threshold;
      case '<':  return value < threshold;
      case '>=': return value >= threshold;
      case '<=': return value <= threshold;
      case '==': return value === threshold;
      case '!=': return value !== threshold;
      default:   return false;
    }
  }
}
