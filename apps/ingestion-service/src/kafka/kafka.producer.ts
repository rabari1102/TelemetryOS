import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Kafka, Producer, CompressionTypes } from 'kafkajs';
import { ConfigService } from '@nestjs/config';
import { TelemetryRawEvent } from '@telemetryos/shared-contracts';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private producer: Producer;
  private readonly logger = new Logger(KafkaProducerService.name);

  constructor(private config: ConfigService) {
    const kafka = new Kafka({
      clientId: 'ingestion-service',
      brokers: this.config.get<string>('KAFKA_BROKERS', 'localhost:9092').split(','),
    });
    this.producer = kafka.producer({ idempotent: true });
  }

  async onModuleInit(): Promise<void> {
    await this.producer.connect();
    this.logger.log('✅ Kafka producer connected');
  }

  async onModuleDestroy(): Promise<void> { await this.producer.disconnect(); }

  async publishTelemetry(event: TelemetryRawEvent): Promise<void> {
    await this.producer.send({
      topic: 'telemetry.raw',
      compression: CompressionTypes.GZIP,
      messages: [{ key: event.tenantId, value: JSON.stringify(event) }],
    });
  }
}
