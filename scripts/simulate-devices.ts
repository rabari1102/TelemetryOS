/**
 * Device simulator — publishes fake telemetry to EMQX MQTT broker
 * Run: npx ts-node scripts/simulate-devices.ts --count=100 --interval=1000
 */
import * as mqtt from 'mqtt';

const COUNT    = parseInt(process.argv.find(a => a.startsWith('--count='))?.split('=')[1]  || '10');
const INTERVAL = parseInt(process.argv.find(a => a.startsWith('--interval='))?.split('=')[1] || '2000');

const TENANT_ID = 'demo-tenant';
const METRICS   = [
  { name: 'temperature', min: 18, max: 95, unit: '°C' },
  { name: 'humidity',    min: 10, max: 90, unit: '%' },
  { name: 'pressure',    min: 950, max: 1050, unit: 'hPa' },
];

console.log(`🚀 Simulating ${COUNT} devices, publishing every ${INTERVAL}ms`);

const clients: mqtt.MqttClient[] = [];

for (let i = 0; i < COUNT; i++) {
  const deviceId = `device-${String(i).padStart(4, '0')}`;
  const client = mqtt.connect(process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883', {
    clientId: `simulator-${deviceId}`,
    reconnectPeriod: 5000,
  });

  client.on('connect', () => {
    const metric = METRICS[i % METRICS.length];
    setInterval(() => {
      const value = parseFloat((metric.min + Math.random() * (metric.max - metric.min)).toFixed(2));
      const topic = `telemetry/${TENANT_ID}/${deviceId}`;
      const payload = JSON.stringify({ metric: metric.name, value, unit: metric.unit, timestamp: Date.now() });
      client.publish(topic, payload, { qos: 1 });
    }, INTERVAL);
  });

  clients.push(client);
  if (i % 100 === 0 && i > 0) {
    console.log(`  ✅ ${i}/${COUNT} devices connected`);
    await new Promise(r => setTimeout(r, 100)); // small delay to avoid overwhelming broker
  }
}

console.log('✅ All simulated devices connected and publishing');
process.on('SIGINT', () => { clients.forEach(c => c.end()); process.exit(0); });
