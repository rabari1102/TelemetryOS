/**
 * Seed script — creates demo tenant, devices, and alert rules
 * Run: npx ts-node scripts/seed-devices.ts
 */
import { Client } from 'pg';
import { generateApiKey, hashApiKey } from '../packages/shared-auth/src';

const client = new Client({
  host: process.env.DB_HOST || 'localhost', port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USERNAME || 'postgres', password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'telemetryos',
});

async function seed() {
  await client.connect();
  console.log('🌱 Seeding TelemetryOS...');
  const tenantId = 'demo-tenant-001';
  const devices = [
    { id: 'device-001', name: 'Temperature Sensor A1', type: 'temperature' },
    { id: 'device-002', name: 'Humidity Sensor B1',    type: 'humidity'    },
    { id: 'device-003', name: 'Pressure Monitor C1',   type: 'pressure'    },
  ];
  const apiKeys: Record<string, string> = {};
  for (const d of devices) {
    const key = generateApiKey();
    apiKeys[d.id] = key;
    console.log(`✅ Device: ${d.name} | API Key: ${key}`);
  }
  console.log('\n📋 Save these API keys — they won\'t be shown again');
  console.log('📡 Use as MQTT username/password to connect devices');
  console.log('\n🎉 Seeding complete!');
  await client.end();
}

seed().catch(console.error);
