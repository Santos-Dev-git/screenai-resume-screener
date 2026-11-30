const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
process.env.NODE_ENV = 'test';
const app = require('../app');

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns service metadata', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.service, 'ScreenAI Backend');
});

test('GET /api/analytics and /api/history return valid structures', async () => {
  const [aRes, hRes] = await Promise.all([
    fetch(`${baseUrl}/api/analytics`),
    fetch(`${baseUrl}/api/history`),
  ]);
  assert.equal(aRes.status, 200);
  assert.equal(hRes.status, 200);
  const analytics = await aRes.json();
  const history = await hRes.json();
  assert.equal(typeof analytics.totalScreened, 'number');
  assert.ok(Array.isArray(history.items));
});

test('POST /api/screen rejects request without PDF file', async () => {
  const form = new FormData();
  form.append('jobDescription', 'Looking for a Full-Stack React and Node.js Engineer with SQL experience.');
  const res = await fetch(`${baseUrl}/api/screen`, { method: 'POST', body: form });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /PDF/i);
});

test('Unknown route returns 404 JSON', async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error, 'Route not found');
});
