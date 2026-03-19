import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { TelemetryRawEvent } from '@telemetryos/shared-contracts';
import { RuleEngineService, AlertRule } from '../rules/rule-engine.service';
import { ZScoreDetector } from '../anomaly/zscore.detector';

const DEMO_RULES: AlertRule[] = [
  { id: 'rule-001', tenantId: 'demo-tenant', metric: 'temperature', operator: '>', threshold: 80, severity: 'critical', cooldownMinutes: 5 },
  { id: 'rule-002', tenantId: 'demo-tenant', metric: 'humidity', operator: '<', threshold: 20, severity: 'warning', cooldownMinutes: 10 },
];

@Injectable()
export class TelemetryConsumer implements OnModuleInit, OnModuleDestroy {
  private consumer: Consumer;
  private readonly logger = new Logger(TelemetryConsumer.name);

  constructor(private config: ConfigService, private rules: RuleEngineService, private anomaly: ZScoreDetector) {
    const kafka = new Kafka({ clientId: 'stream-processor', brokers: this.config.get<string>('KAFKA_BROKERS', 'localhost:9092').split(',') });
    this.consumer = kafka.consumer({ groupId: 'stream-processor-group' });
  }

  async onModuleInit(): Promise<void> {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: 'telemetry.raw', fromBeginning: false });
    await this.consumer.run({ eachMessage: (p) => this.process(p) });
    this.logger.log('✅ Consuming telemetry.raw');
  }

  async onModuleDestroy(): Promise<void> { await this.consumer.disconnect(); }

  private async process({ message }: EachMessagePayload): Promise<void> {
    try {
      const event: TelemetryRawEvent = JSON.parse(message.value!.toString());
      const alerts = this.rules.evaluate(event, DEMO_RULES);
      const anomaly = this.anomaly.isAnomaly(event.deviceId, event.metric, event.value);
      if (alerts.length) this.logger.warn(`⚠️  ${alerts.length} alert(s) for device ${event.deviceId}`);
      if (anomaly)       this.logger.warn(`🔍 Anomaly: device=${event.deviceId} metric=${event.metric}`);
    } catch (err) { this.logger.error('Processing error:', err); }
  }
}
