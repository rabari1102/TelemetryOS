import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { Pool } from 'pg';
import { TelemetryRawEvent } from '@telemetryos/shared-contracts';

@Injectable()
export class TimescaleWriterService implements OnModuleInit, OnModuleDestroy {
  private consumer: Consumer;
  private pool: Pool;
  private readonly logger = new Logger(TimescaleWriterService.name);
  private buffer: TelemetryRawEvent[] = [];
  private flushTimer: NodeJS.Timeout;

  constructor(private config: ConfigService) {
    const kafka = new Kafka({
      clientId: 'storage-service',
      brokers: this.config.get<string>('KAFKA_BROKERS', 'localhost:9092').split(','),
    });
    this.consumer = kafka.consumer({ groupId: 'storage-service-group' });
    this.pool = new Pool({
      host: this.config.get('TSDB_HOST', 'localhost'),
      port: this.config.get<number>('TSDB_PORT', 5433),
      user: this.config.get('TSDB_USERNAME', 'postgres'),
      password: this.config.get('TSDB_PASSWORD', 'postgres'),
      database: this.config.get('TSDB_NAME', 'telemetry'),
      max: 20,
    });
  }

  async onModuleInit(): Promise<void> {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: 'telemetry.raw', fromBeginning: false });
    await this.consumer.run({ eachMessage: (p) => this.buffer_message(p) });
    // Flush buffer every 500ms for batch inserts
    this.flushTimer = setInterval(() => this.flush(), 500);
    this.logger.log('✅ Storage service consuming telemetry.raw → TimescaleDB');
  }

  async onModuleDestroy(): Promise<void> {
    clearInterval(this.flushTimer);
    await this.flush();
    await this.consumer.disconnect();
    await this.pool.end();
  }

  private async buffer_message({ message }: EachMessagePayload): Promise<void> {
    const event: TelemetryRawEvent = JSON.parse(message.value!.toString());
    this.buffer.push(event);
    if (this.buffer.length >= 500) await this.flush(); // Flush on 500 buffered
  }

  private async flush(): Promise<void> {
    if (this.buffer.length === 0) return;
    const batch = this.buffer.splice(0, this.buffer.length);
    try {
      // Build multi-row INSERT for TimescaleDB
      const values: any[] = [];
      const placeholders = batch.map((e, i) => {
        const base = i * 6;
        values.push(new Date(e.timestamp), e.device_id || e.deviceId, e.tenant_id || e.tenantId, e.metric, e.value, JSON.stringify(e.tags || {}));
        return `($${base+1}, $${base+2}, $${base+3}, $${base+4}, $${base+5}, $${base+6})`;
      });
      await this.pool.query(
        `INSERT INTO telemetry (time, device_id, tenant_id, metric, value, tags) VALUES ${placeholders.join(',')} ON CONFLICT DO NOTHING`,
        values,
      );
      this.logger.debug(`Flushed ${batch.length} events to TimescaleDB`);
    } catch (err) {
      this.logger.error(`Failed to flush ${batch.length} events:`, err);
    }
  }
}
