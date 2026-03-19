import { ZScoreDetector } from '../../apps/stream-processor/src/anomaly/zscore.detector';

describe('ZScoreDetector', () => {
  let detector: ZScoreDetector;

  beforeEach(() => { detector = new ZScoreDetector(); });

  it('should return false with fewer than 10 samples (insufficient baseline)', () => {
    for (let i = 0; i < 9; i++) {
      expect(detector.isAnomaly('dev-1', 'temperature', 25)).toBe(false);
    }
  });

  it('should NOT flag normal values as anomalies', () => {
    // Build a stable baseline around 25°C
    for (let i = 0; i < 50; i++) {
      detector.isAnomaly('dev-1', 'temperature', 24 + Math.random() * 2);
    }
    expect(detector.isAnomaly('dev-1', 'temperature', 25.5)).toBe(false);
  });

  it('should detect extreme outlier as anomaly', () => {
    // Stable baseline: 25°C ± 0.5
    for (let i = 0; i < 50; i++) {
      detector.isAnomaly('dev-1', 'temperature', 24.5 + Math.random());
    }
    // 200°C is clearly an anomaly (z-score >> 3.0)
    expect(detector.isAnomaly('dev-1', 'temperature', 200)).toBe(true);
  });

  it('should track different metrics independently per device', () => {
    for (let i = 0; i < 50; i++) {
      detector.isAnomaly('dev-1', 'temperature', 25);
      detector.isAnomaly('dev-1', 'humidity', 60);
    }
    // Normal humidity is not anomaly even if temperature baseline is different
    expect(detector.isAnomaly('dev-1', 'humidity', 61)).toBe(false);
  });

  it('should track different devices independently', () => {
    for (let i = 0; i < 50; i++) {
      detector.isAnomaly('dev-1', 'temperature', 25);
      detector.isAnomaly('dev-2', 'temperature', 80);
    }
    // 80°C is normal for dev-2 but would be anomaly for dev-1
    expect(detector.isAnomaly('dev-2', 'temperature', 82)).toBe(false);
    expect(detector.isAnomaly('dev-1', 'temperature', 80)).toBe(true);
  });
});
