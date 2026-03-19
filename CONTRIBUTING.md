# Contributing to TelemetryOS

## Monorepo Setup

```bash
git clone https://github.com/rabari1102/TelemetryOS.git
cd TelemetryOS
npm install
cp .env.example .env
docker compose -f infra/docker/docker-compose.yml up -d
```

## Running a Single Service

```bash
# Start management API only
npm run start:dev --workspace=apps/management-api

# Start all services (in separate terminals)
npm run start:dev --workspace=apps/ingestion-service
npm run start:dev --workspace=apps/stream-processor
npm run start:dev --workspace=apps/storage-service
```

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready |
| `develop` | Integration |
| `feature/*` | New features |
| `fix/*` | Bug fixes |

## Commit Convention

`type(scope): description`

Scopes: `ingestion`, `stream-processor`, `storage`, `alert`,
        `websocket`, `management-api`, `packages`, `infra`, `ci`

## Running Tests

```bash
npm run test                # All unit/integration tests
k6 run tests/load/k6-10k-devices.js  # Load test
```

## Adding a New Alert Channel

1. Create `apps/alert-service/src/channels/slack.channel.ts`
2. Implement `send(alert: TelemetryAlertEvent, config: any): Promise<void>`
3. Register in `AlertModule`
4. Add `slack` to alert rule channels JSONB schema
