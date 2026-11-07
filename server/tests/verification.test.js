process.env.REQUIRE_EMAIL_VERIFICATION = 'true';
const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request } = require('./helpers/setup');

const body = { name: 'Verify Me', username: 'verifyme', email: 'verify@example.com', password: 'abcdefg1' };

test('e-mail verification flow, then password reset', async () => {
  const agent = request.agent(app);
  let res = await agent.post('/api/auth/register').send(body);
  assert.equal(res.status, 201);
  assert.equal(res.body.requiresVerification, true);
  assert.equal(res.headers['set-cookie'], undefined);
  assert.match(res.body.verificationUrl, /\/verify-email\/[a-f0-9]{64}$/);
  const token = res.body.verificationUrl.split('/').pop();

  assert.equal((await agent.post('/api/auth/login').send({ email: body.email, password: body.password })).status, 403);
  assert.equal((await agent.get(`/api/auth/verify-email/${'0'.repeat(64)}`)).status, 400);
  assert.equal((await agent.get(`/api/auth/verify-email/${token}`)).status, 200);
  assert.equal((await agent.get(`/api/auth/verify-email/${token}`)).status, 400);
  assert.equal((await agent.post('/api/auth/login').send({ email: body.email, password: body.password })).status, 200);

  res = await request(app).post('/api/auth/forgot-password').send({ email: body.email });
  assert.equal(res.status, 200);
  const reset = res.body.resetUrl.split('/').pop();
  assert.equal((await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' })).body.resetUrl, undefined);
  assert.equal((await request(app).post('/api/auth/reset-password').send({ token: reset, password: 'weak' })).status, 400);
  assert.equal((await request(app).post('/api/auth/reset-password').send({ token: reset, password: 'brandnew123' })).status, 200);
  assert.equal((await agent.get('/api/auth/me')).status, 401);
  assert.equal((await request(app).post('/api/auth/login').send({ email: body.email, password: 'brandnew123' })).status, 200);
});
