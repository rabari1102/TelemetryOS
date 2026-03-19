import { RuleEngineService, AlertRule } from '../../apps/stream-processor/src/rules/rule-engine.service';
import { TelemetryRawEvent } from '../../packages/shared-contracts/src';

describe('RuleEngineService', () => {
  let service: RuleEngineService;

  const RULES: AlertRule[] = [
    { id: 'r1', tenantId: 'tenant-1', metric: 'temperature', operator: '>', threshold: 80, severity: 'critical', cooldownMinutes: 5 },
    { id: 'r2', tenantId: 'tenant-1', metric: 'humidity',    operator: '<', threshold: 20, severity: 'warning',  cooldownMinutes: 10 },
    { id: 'r3', tenantId: 'tenant-1', metric: 'pressure',    operator: '>=', threshold: 1050, severity: 'info',  cooldownMinutes: 15 },
  ];

  const makeEvent = (metric: string, value: number, tenantId = 'tenant-1'): TelemetryRawEvent => ({
    eventId: 'evt-1', tenantId, deviceId: 'dev-1', metric, value,
    timestamp: Date.now(), receivedAt: Date.now(),
  });

  beforeEach(() => { service = new RuleEngineService(); });

  it('should trigger critical alert when temperature exceeds threshold', () => {
    const alerts = service.evaluate(makeEvent('temperature', 85), RULES);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].severity).toBe('critical');
    expect(alerts[0].triggeredValue).toBe(85);
    expect(alerts[0].threshold).toBe(80);
  });

  it('should NOT trigger alert when temperature is below threshold', () => {
    const alerts = service.evaluate(makeEvent('temperature', 75), RULES);
    expect(alerts).toHaveLength(0);
  });

  it('should trigger warning when humidity drops below threshold', () => {
    const alerts = service.evaluate(makeEvent('humidity', 15), RULES);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].severity).toBe('warning');
  });

  it('should NOT trigger alert for different tenant', () => {
    const alerts = service.evaluate(makeEvent('temperature', 90, 'other-tenant'), RULES);
    expect(alerts).toHaveLength(0);
  });

  it('should trigger on exact threshold with >= operator', () => {
    const alerts = service.evaluate(makeEvent('pressure', 1050), RULES);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].operator).toBe('>=');
  });

  it('should include alert metadata: alertId, message, triggeredAt', () => {
    const alerts = service.evaluate(makeEvent('temperature', 90), RULES);
    expect(alerts[0].alertId).toBeDefined();
    expect(alerts[0].message).toContain('temperature');
    expect(alerts[0].triggeredAt).toBeGreaterThan(0);
  });
});
