# Changelog

All notable changes to TelemetryOS are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)

---

## [1.0.0] — 2025-03-19

### Added

#### Microservices Architecture
- 6 independent NestJS services in npm workspaces monorepo
- 3 shared packages: contracts, auth utilities, structured logger
- All services communicate via Kafka — no direct service-to-service calls

#### Ingestion Service
- EMQX MQTT broker integration (wildcard subscription: telemetry/+/+)
- Multi-tenant routing from topic path (tenant_id/device_id)
- Kafka producer with GZIP compression and idempotent delivery

#### Stream Processor
- Kafka consumer group (stream-processor-group) on telemetry.raw
- Rule engine: 6 comparison operators (>, <, >=, <=, ==, !=)
- Z-score anomaly detector with configurable rolling window (100 samples)
- Statistical threshold: 3.0 standard deviations from rolling mean

#### Storage Service
- Kafka consumer → TimescaleDB batch writer
- 500-event buffer with 500ms periodic flush
- TimescaleDB hypertable auto-partitioned by 1-day chunks
- Daily retention cleanup via @nestjs/schedule cron job

#### Alert Service
- Email channel (Nodemailer SMTP) with severity-based HTML templates
- Webhook channel with HMAC-SHA256 payload signing
- BullMQ queue with exponential backoff retries (3 attempts)

#### WebSocket Gateway
- Socket.io with per-tenant room isolation (tenant:{id} rooms)
- pushTelemetry, pushAlert, pushDeviceStatus broadcast methods
- Redis pub/sub adapter ready for horizontal scaling

#### Management API
- Device registry with SHA-256 API key hashing
- TimescaleDB telemetry query with time_bucket() aggregations
- Swagger/OpenAPI 3.0 documentation
- JWT authentication guard

#### Infrastructure
- Docker Compose: EMQX, Kafka, Zookeeper, Kafka UI, PostgreSQL,
  TimescaleDB, Redis (7 services)
- TimescaleDB init SQL: hypertable, indexes, continuous aggregates,
  90-day retention policy
- Prometheus scrape config + production alert rules
- k6 load test: 10,000 device simulation with ramp stages

---

## [Upcoming] — v1.1.0
- Redis alert cooldown (SET NX with TTL)
- Kubernetes Helm charts
- OpenTelemetry distributed tracing
- Per-tenant custom anomaly thresholds
- Multi-region active-active replication
