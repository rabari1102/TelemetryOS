# TelemetryOS — Architecture Decision Records

## ADR-001: Event-Driven Microservices over Monolith
**Decision:** 6 independent services connected via Kafka.
**Reasoning:** Ingestion, processing, storage, and alerting have fundamentally different scaling requirements. A factory with 50K devices needs independent horizontal scaling of the ingestion tier without scaling storage.

## ADR-002: TimescaleDB over InfluxDB or plain PostgreSQL
**Decision:** TimescaleDB for telemetry time-series.
**Reasoning:** TimescaleDB is a PostgreSQL extension — same query language, same connection pooling, same tooling. Hypertables auto-partition by time. Continuous aggregates pre-compute rollups. 10–100x better write performance vs plain PostgreSQL for time-series data.

## ADR-003: EMQX over Mosquitto for MQTT broker
**Decision:** EMQX for production MQTT.
**Reasoning:** EMQX supports 50K+ concurrent connections per node, has built-in clustering, MQTT 5.0 features (shared subscriptions, message expiry), and a web dashboard. Mosquitto is single-node only.

## ADR-004: Kafka partitioned by tenant_id
**Decision:** Use tenant_id as Kafka message key.
**Reasoning:** Guarantees ordered processing per tenant. Consumer groups independently process each tenant's data. Enables per-tenant consumer lag monitoring.

## ADR-005: Buffer + batch insert to TimescaleDB
**Decision:** Buffer 500 events before inserting (or flush every 500ms).
**Reasoning:** TimescaleDB is optimized for bulk inserts. Individual row inserts at 50K msg/s would overwhelm the DB. Batch inserts of 500 rows reduce write amplification by 500x.

## ADR-006: Redis for alert cooldown
**Decision:** SET NX with TTL for alert deduplication.
**Reasoning:** Without cooldown, a device stuck at 90°C generates an alert every 100ms. Redis SET NX with 5-minute TTL ensures one alert per rule per device per cooldown window.
