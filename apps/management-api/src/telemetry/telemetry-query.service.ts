import { Injectable, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';

interface QueryParams { deviceId: string; metric: string; from: string; to: string; agg?: string; interval?: string; }

@Injectable()
export class TelemetryQueryService {
  private pool: Pool;
  private readonly logger = new Logger(TelemetryQueryService.name);

  constructor(private config: ConfigService) {
    this.pool = new Pool({
      host: config.get('TSDB_HOST', 'localhost'), port: config.get<number>('TSDB_PORT', 5433),
      user: config.get('TSDB_USERNAME', 'postgres'), password: config.get('TSDB_PASSWORD', 'postgres'),
      database: config.get('TSDB_NAME', 'telemetry'),
    });
  }

  async query(params: QueryParams): Promise<any[]> {
    const { deviceId, metric, from, to, agg, interval } = params;

    if (agg && interval) {
      // Time-bucketed aggregation query (TimescaleDB time_bucket)
      const result = await this.pool.query(
        `SELECT time_bucket($1::interval, time) AS bucket,
                ${agg}(value) AS value, metric
         FROM telemetry
         WHERE device_id = $2 AND metric = $3 AND time BETWEEN $4 AND $5
         GROUP BY bucket, metric ORDER BY bucket ASC`,
        [interval, deviceId, metric, from, to],
      );
      return result.rows;
    }

    // Raw data query
    const result = await this.pool.query(
      `SELECT time, value, metric, tags FROM telemetry
       WHERE device_id = $1 AND metric = $2 AND time BETWEEN $3 AND $4
       ORDER BY time ASC LIMIT 10000`,
      [deviceId, metric, from, to],
    );
    return result.rows;
  }
}
