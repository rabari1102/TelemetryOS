import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mqtt from 'mqtt';
import { KafkaProducerService } from '../kafka/kafka.producer';
import { TelemetryRawEvent } from '@telemetryos/shared-contracts';
import { v4 as uuid } from 'uuid';

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private client: mqtt.MqttClient;
  private readonly logger = new Logger(MqttService.name);

  constructor(private config: ConfigService, private kafkaProducer: KafkaProducerService) {}

  onModuleInit(): void {
    const brokerUrl = this.config.get<string>('MQTT_BROKER_URL', 'mqtt://localhost:1883');
    this.client = mqtt.connect(brokerUrl, {
      clientId: `ingestion-${uuid()}`,
      reconnectPeriod: 3000,
    });
    this.client.on('connect', () => {
      this.logger.log('✅ Connected to EMQX MQTT broker');
      this.client.subscribe('telemetry/+/+', { qos: 1 });
    });
    this.client.on('message', (topic, payload) => this.handleMessage(topic, payload));
    this.client.on('error', (err) => this.logger.error('MQTT error:', err.message));
  }

  onModuleDestroy(): void { this.client?.end(); }

  private async handleMessage(topic: string, payload: Buffer): Promise<void> {
    try {
      const [, tenantId, deviceId] = topic.split('/');
      const data = JSON.parse(payload.toString());
      if (!data.metric || data.value === undefined) return;
      const event: TelemetryRawEvent = {
        eventId: uuid(), tenantId, deviceId,
        metric: String(data.metric), value: Number(data.value),
        unit: data.unit, tags: data.tags,
        timestamp: data.timestamp || Date.now(), receivedAt: Date.now(),
      };
      await this.kafkaProducer.publishTelemetry(event);
    } catch (err) {
      this.logger.error(`Failed to process MQTT message on ${topic}:`, err);
    }
  }
}
