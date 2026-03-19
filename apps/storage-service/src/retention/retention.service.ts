import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RetentionService {
  private pool: Pool;
  private readonly logger = new Logger(RetentionService.name);
  private readonly RETENTION_DAYS = 90;

  constructor(private config: ConfigService) {
    this.pool = new Pool({
      host: this.config.get('TSDB_HOST', 'localhost'),
      port: this.config.get<number>('TSDB_PORT', 5433),
      user: this.config.get('TSDB_USERNAME', 'postgres'),
      password: this.config.get('TSDB_PASSWORD', 'postgres'),
      database: this.config.get('TSDB_NAME', 'telemetry'),
    });
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async runRetentionCleanup(): Promise<void> {
    this.logger.log(`Running retention cleanup (keeping ${this.RETENTION_DAYS} days)...`);
    const result = await this.pool.query(
      `DELETE FROM telemetry WHERE time < NOW() - INTERVAL '${this.RETENTION_DAYS} days'`
    );
    this.logger.log(`Retention cleanup complete — deleted ${result.rowCount} old telemetry rows`);
  }
}
