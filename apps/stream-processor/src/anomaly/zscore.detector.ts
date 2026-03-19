import { Injectable, Logger } from '@nestjs/common';

interface MetricStats { values: number[]; sum: number; count: number; }

@Injectable()
export class ZScoreDetector {
  private readonly logger = new Logger(ZScoreDetector.name);
  private readonly stats = new Map<string, MetricStats>();
  private readonly WINDOW = 100;
  private readonly THRESHOLD = 3.0;

  isAnomaly(deviceId: string, metric: string, value: number): boolean {
    const key = `${deviceId}:${metric}`;
    let s = this.stats.get(key) || { values: [], sum: 0, count: 0 };
    s.values.push(value); s.sum += value; s.count++;
    if (s.values.length > this.WINDOW) { s.sum -= s.values.shift()!; s.count--; }
    this.stats.set(key, s);
    if (s.count < 10) return false;
    const mean = s.sum / s.count;
    const std = Math.sqrt(s.values.reduce((a, v) => a + (v - mean) ** 2, 0) / s.count);
    if (std === 0) return false;
    const z = Math.abs((value - mean) / std);
    if (z > this.THRESHOLD) this.logger.warn(`Anomaly: device=${deviceId} metric=${metric} value=${value} z=${z.toFixed(2)}`);
    return z > this.THRESHOLD;
  }
}
