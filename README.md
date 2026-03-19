<div align="center">

# 📡 TelemetryOS

### Real-Time IoT Device Intelligence Platform

[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=for-the-badge&logo=nestjs)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![Kafka](https://img.shields.io/badge/Apache_Kafka-Stream-231F20?style=for-the-badge&logo=apachekafka)](https://kafka.apache.org)
[![TimescaleDB](https://img.shields.io/badge/TimescaleDB-Time--Series-FDB515?style=for-the-badge&logo=postgresql)](https://timescale.com)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis)](https://redis.io)
[![MQTT](https://img.shields.io/badge/MQTT-5.0-660066?style=for-the-badge&logo=mqtt)](https://mqtt.org)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://docker.com)
[![CI](https://github.com/rabari1102/TelemetryOS/actions/workflows/ci.yml/badge.svg)](https://github.com/rabari1102/TelemetryOS/actions)

> A production-grade, multi-tenant IoT telemetry ingestion and alerting platform capable of handling **50,000+ concurrent MQTT device connections**. Built on an event-driven microservices architecture with Kafka stream processing, TimescaleDB time-series storage, and real-time WebSocket fan-out.

</div>

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           TelemetryOS Platform                               │
│                                                                              │
│  IoT Devices ──── MQTT (Port 1883) ────► EMQX Broker                       │
│                                               │                              │
│                              ┌────────────────▼──────────────────┐          │
│                              │      Ingestion Service             │          │
│                              │  • MQTT subscriber                │          │
│                              │  • API key validation             │          │
│                              │  • Schema validation (Zod)        │          │
│                              └────────────────┬──────────────────┘          │
│                                               │ Kafka: telemetry.raw        │
│                   ┌───────────────────────────▼────────────────────────┐    │
│                   │              Stream Processor                       │    │
│                   │  • Kafka consumer (partitioned by tenant_id)       │    │
│                   │  • Rule engine (threshold evaluation)              │    │
│                   │  • Z-score anomaly detection                       │    │
│                   │  • Publishes to: telemetry.alerts topic            │    │
│                   └───────────┬─────────────────────┬──────────────────┘    │
│                               │                     │                        │
│               ┌───────────────▼──────┐  ┌───────────▼──────────────────┐   │
│               │   Storage Service    │  │      Alert Service            │   │
│               │  • TimescaleDB write │  │  • BullMQ delivery queue      │   │
│               │  • Retention policy  │  │  • Email/Webhook/FCM channels │   │
│               │  • Hypertable mgmt   │  │  • HMAC-signed webhooks       │   │
│               └──────────────────────┘  └──────────────────────────────┘   │
│                                                                              │
│               ┌──────────────────────────────────────────────────────┐      │
│               │           WebSocket Gateway                           │      │
│               │  • Redis pub/sub adapter (horizontal scaling)        │      │
│               │  • Per-tenant Socket.io rooms                        │      │
│               │  • Live telemetry push to dashboards                 │      │
│               └──────────────────────────────────────────────────────┘      │
│                                                                              │
│               ┌──────────────────────────────────────────────────────┐      │
│               │           Management API                              │      │
│               │  • Tenant / Device / Rule CRUD                       │      │
│               │  • Historical query API (TimescaleDB)                │      │
│               │  • JWT + API Key authentication                      │      │
│               └──────────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### 📥 High-Volume Ingestion
- **EMQX MQTT broker** — handles 50,000+ concurrent device connections
- **Per-device API key authentication** at MQTT layer
- **Zod schema validation** per device type
- **Kafka producer** with batching for high-throughput ingestion

### ⚡ Real-Time Stream Processing
- **Kafka consumer groups** partitioned by `tenant_id`
- **Rule engine** — threshold alerts (temperature > 80°C → fire alert)
- **Z-score anomaly detector** — statistical outlier detection
- **Rolling average** computation per metric per device

### 💾 Time-Series Storage
- **TimescaleDB hypertables** — auto-partitioned by time
- **Continuous aggregates** — pre-computed 1min/1hour/1day rollups
- **Data retention policies** — auto-delete after configurable days
- **Sub-100ms range queries** across 1B+ telemetry rows

### 🚨 Multi-Channel Alerting
- **Email** via SMTP with HTML templates
- **Webhooks** with HMAC-SHA256 signature for security
- **FCM** push via Firebase Admin SDK
- **BullMQ retry** with exponential backoff (3 attempts)
- **Alert cooldown** via Redis (no alert spam)

### 📊 Real-Time Dashboard
- **Socket.io WebSocket gateway** with per-tenant room isolation
- **Redis pub/sub adapter** for horizontal scaling
- **Live device metric streaming** to frontend dashboards
- **Device online/offline events** pushed in real time

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| MQTT Broker | EMQX 5.0 | 50K+ device connections |
| Message Stream | Apache Kafka (KafkaJS) | Durable, ordered telemetry stream |
| Time-Series DB | TimescaleDB (PostgreSQL) | Fast time-range queries |
| Metadata DB | PostgreSQL + TypeORM | Tenants, devices, rules, alerts |
| Cache | Redis 7 | Pub/sub, rule cache, rate limiting |
| Queue | BullMQ | Alert delivery, retries |
| WebSocket | Socket.io + Redis adapter | Real-time dashboard push |
| Runtime | Node.js 20 LTS | All services |
| Framework | NestJS 10 + TypeScript 5 | Service structure |
| Containerization | Docker + Docker Compose | Local dev stack |
| CI/CD | GitHub Actions | Lint, test, build |
| Monitoring | Prometheus + Grafana | Metrics and dashboards |

---

## 📁 Monorepo Structure

```
TelemetryOS/
├── apps/
│   ├── ingestion-service/       # MQTT subscriber → Kafka producer
│   ├── stream-processor/        # Kafka consumer → rule engine → alerts
│   ├── alert-service/           # BullMQ alert delivery (email/webhook/FCM)
│   ├── storage-service/         # Kafka consumer → TimescaleDB writer
│   ├── websocket-gateway/       # Socket.io + Redis pub/sub fan-out
│   └── management-api/          # REST API for devices, rules, tenants
├── packages/
│   ├── shared-contracts/        # Kafka message TypeScript interfaces
│   ├── shared-auth/             # JWT + API key utilities
│   └── shared-logger/           # Winston structured logger
├── infra/
│   ├── docker/                  # Docker Compose (full stack)
│   └── kubernetes/              # Helm charts per service
├── monitoring/
│   ├── prometheus/              # Metrics scrape config
│   └── grafana/                 # Pre-built dashboards
├── scripts/
│   ├── seed-devices.ts          # Create demo tenant + devices
│   └── simulate-devices.ts      # Simulate N devices sending telemetry
├── tests/
│   ├── integration/             # Testcontainers integration tests
│   └── load/                    # k6 load test (10K devices)
└── .github/workflows/           # CI pipeline
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+, Docker & Docker Compose

### 1. Clone & Install

```bash
git clone https://github.com/rabari1102/TelemetryOS.git
cd TelemetryOS
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

### 3. Start Full Stack

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

Services started:
- EMQX MQTT broker → `mqtt://localhost:1883`
- Kafka + Zookeeper → `localhost:9092`
- TimescaleDB → `localhost:5432`
- Redis → `localhost:6379`
- Kafka UI → `http://localhost:8080`

### 4. Run All Services

```bash
# Terminal 1 — Management API
npm run start:dev --workspace=apps/management-api

# Terminal 2 — Ingestion Service
npm run start:dev --workspace=apps/ingestion-service

# Terminal 3 — Stream Processor
npm run start:dev --workspace=apps/stream-processor

# Terminal 4 — Storage Service
npm run start:dev --workspace=apps/storage-service

# Terminal 5 — Alert Service
npm run start:dev --workspace=apps/alert-service

# Terminal 6 — WebSocket Gateway
npm run start:dev --workspace=apps/websocket-gateway
```

### 5. Simulate Devices

```bash
# Seed demo data
npx ts-node scripts/seed-devices.ts

# Simulate 100 devices sending telemetry
npx ts-node scripts/simulate-devices.ts --count=100 --interval=1000
```

---

## 📡 Data Flow

```
1. Device connects to EMQX with API key (MQTT username/password)
2. Device publishes: telemetry/{tenant_id}/{device_id}
   Payload: { metric: "temperature", value: 87.3, timestamp: 1710000000 }

3. Ingestion Service:
   - MQTT subscriber receives message
   - Validates device API key (Redis cache → PostgreSQL fallback)
   - Validates payload schema (Zod)
   - Publishes to Kafka topic: telemetry.raw
     Key: tenant_id (ensures ordered processing per tenant)

4. Stream Processor (Kafka consumer):
   - Reads from telemetry.raw
   - Checks cached alert rules for device (Redis, TTL 30s)
   - Evaluates threshold rules (temperature > 80 → alert)
   - Runs Z-score anomaly detection (rolling window per device)
   - If alert: publishes to Kafka topic: telemetry.alerts
   - Publishes to Redis pub/sub: live-telemetry:{tenant_id}

5. Storage Service (Kafka consumer):
   - Reads from telemetry.raw
   - Batch-inserts into TimescaleDB hypertable
   - TimescaleDB auto-partitions by time (chunk_interval: 1 day)

6. Alert Service (Kafka consumer):
   - Reads from telemetry.alerts
   - Checks Redis alert cooldown (skip if same alert in last 5min)
   - Queues delivery jobs in BullMQ (email + webhook + FCM)
   - BullMQ workers deliver with 3 retries + exponential backoff

7. WebSocket Gateway:
   - Subscribes to Redis pub/sub: live-telemetry:{tenant_id}
   - Pushes metrics to all connected clients in tenant room
   - Device online/offline events pushed separately
```

---

## 🗃️ Database Schema

### PostgreSQL (Metadata)

```sql
tenants(id UUID, name, api_key, plan, created_at)
devices(id UUID, tenant_id FK, name, type, api_key_hash, last_seen, metadata JSONB)
alert_rules(id UUID, tenant_id FK, device_id FK, metric, operator, threshold, channels JSONB, cooldown_minutes)
alert_events(id UUID, tenant_id FK, rule_id FK, device_id FK, value FLOAT, status, triggered_at)
alert_deliveries(id UUID, alert_id FK, channel, status, attempts, last_error, delivered_at)
```

### TimescaleDB (Telemetry — Hypertable)

```sql
telemetry(
  time        TIMESTAMPTZ NOT NULL,
  device_id   UUID NOT NULL,
  tenant_id   UUID NOT NULL,
  metric      TEXT NOT NULL,
  value       DOUBLE PRECISION NOT NULL,
  tags        JSONB
)
-- Auto-partitioned by time (1 day chunks)
-- Index on (device_id, metric, time DESC) for fast queries
```

---

## 📈 API Reference

### Management API (JWT Required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/tenants` | Create tenant |
| POST | `/api/devices` | Register device |
| GET | `/api/devices` | List tenant devices |
| GET | `/api/devices/:id/telemetry` | Query device telemetry |
| POST | `/api/rules` | Create alert rule |
| GET | `/api/alerts` | List alert events |

### Query Parameters (Telemetry)

```
GET /api/devices/:id/telemetry?metric=temperature&from=2024-01-01&to=2024-01-02&agg=avg&interval=1h
```

---

## 🧪 Testing

```bash
# Unit tests (all services)
npm run test

# Integration tests (Testcontainers)
npm run test:integration

# Load test (k6 — 10,000 devices)
k6 run tests/load/k6-10k-devices.js
```

---

## 📊 Monitoring

- **Prometheus** metrics at `/metrics` per service
- **Grafana dashboards** pre-built for:
  - Kafka consumer lag
  - Ingestion rate (messages/sec)
  - Alert delivery success rate
  - TimescaleDB insert rate

---

## 🗺️ Roadmap

- [x] MQTT ingestion with EMQX integration
- [x] Kafka stream processing pipeline
- [x] Threshold rule engine
- [x] Z-score anomaly detection
- [x] TimescaleDB time-series storage
- [x] Multi-channel alert delivery (email/webhook/FCM)
- [x] WebSocket real-time dashboard push
- [x] Multi-tenant architecture
- [x] Docker Compose full stack
- [ ] Kubernetes Helm charts
- [ ] Per-tenant custom ML anomaly models
- [ ] OpenTelemetry distributed tracing
- [ ] Multi-region active-active replication

---

## 👨‍💻 Author

**Pragnesh Kalotara** — Team Lead & Senior Backend Developer

[![Portfolio](https://img.shields.io/badge/Portfolio-thepragnesh.in-7c3aed?style=flat-square&logo=web)](https://thepragnesh.in)
[![GitHub](https://img.shields.io/badge/GitHub-rabari1102-181717?style=flat-square&logo=github)](https://github.com/rabari1102)

> Built on experience architecting Telep-Eco — a real-time MQTT monitoring system handling 5,000+ concurrent IoT device connections in production.

---

<div align="center">
<sub>⭐ Star this repo if it helped you understand production IoT backend architecture</sub>
</div>
