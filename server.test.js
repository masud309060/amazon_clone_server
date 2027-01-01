const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app } = require('./server');

test('GET / returns hello world', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.equal(res.text, 'hello world');
});

test('GET /products returns product catalog array', async () => {
  const res = await request(app).get('/products');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length > 0);
  assert.ok(res.body[0].id);
  assert.ok(res.body[0].title);
});

test('GET /products/:id returns single product or 404', async () => {
  const okRes = await request(app).get('/products/111221');
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.id, '111221');

  const notFoundRes = await request(app).get('/products/non-existent-id');
  assert.equal(notFoundRes.status, 404);
});

test('POST /payments/create rejects invalid total when stripe is configured or returns 503', async () => {
  const res = await request(app).post('/payments/create?total=0');
  assert.ok([400, 503].includes(res.status));
});

test('GET /order/details returns 503 when DB is not connected in unit test', async () => {
  const res = await request(app).get('/order/details?email=test@example.com');
  assert.equal(res.status, 503);
});

