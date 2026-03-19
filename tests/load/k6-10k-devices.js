/**
 * k6 load test — simulates 10,000 devices sending telemetry
 * Run: k6 run tests/load/k6-10k-devices.js
 */
import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 1000  },
    { duration: '3m', target: 5000  },
    { duration: '3m', target: 10000 },
    { duration: '2m', target: 10000 },
    { duration: '1m', target: 0     },
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const deviceId = `device-${Math.floor(Math.random() * 10000)}`;
  const payload = JSON.stringify({ metric: 'temperature', value: 20 + Math.random() * 60, timestamp: Date.now() });
  const res = http.post(`${BASE_URL}/api/telemetry/ingest`, payload, {
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer test-token' },
  });
  check(res, { 'status 2xx': (r) => r.status >= 200 && r.status < 300 });
  sleep(1);
}
