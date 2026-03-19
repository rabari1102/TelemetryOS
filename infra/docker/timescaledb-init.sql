-- Enable TimescaleDB extension
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Create telemetry hypertable
CREATE TABLE IF NOT EXISTS telemetry (
  time        TIMESTAMPTZ       NOT NULL,
  device_id   UUID              NOT NULL,
  tenant_id   UUID              NOT NULL,
  metric      TEXT              NOT NULL,
  value       DOUBLE PRECISION  NOT NULL,
  tags        JSONB             DEFAULT '{}'
);

-- Convert to hypertable partitioned by time (1 day chunks)
SELECT create_hypertable('telemetry', 'time', if_not_exists => TRUE, chunk_time_interval => INTERVAL '1 day');

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_telemetry_device_metric_time
  ON telemetry (device_id, metric, time DESC);

CREATE INDEX IF NOT EXISTS idx_telemetry_tenant_time
  ON telemetry (tenant_id, time DESC);

-- Continuous aggregate: 1-minute rollups
CREATE MATERIALIZED VIEW IF NOT EXISTS telemetry_1min
WITH (timescaledb.continuous) AS
  SELECT time_bucket('1 minute', time) AS bucket,
         device_id, tenant_id, metric,
         avg(value) AS avg_value,
         min(value) AS min_value,
         max(value) AS max_value,
         count(*)   AS sample_count
  FROM telemetry
  GROUP BY bucket, device_id, tenant_id, metric
WITH NO DATA;

-- Data retention: auto-drop chunks older than 90 days
SELECT add_retention_policy('telemetry', INTERVAL '90 days', if_not_exists => TRUE);

COMMENT ON TABLE telemetry IS 'TimescaleDB hypertable for IoT device telemetry (partitioned by 1-day chunks)';
