const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { app, request } = require('./helpers/setup');
const { UPLOADS_ROOT } = require('../src/utils/upload');

const ORIGIN = 'http://localhost:5173';
const today = new Date().toISOString().slice(0, 10);

const PNG_BYTES = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c6360000002000100ffff03000006000557bfabd40000000049454e44ae426082', 'hex');

async function registerUser(agent, email, username) {
  const res = await agent.post('/api/auth/register').set('Origin', ORIGIN).send({ name: 'Image Tester', username, email, password: 'abcdefg1' });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body.user;
}

test('profile picture: upload, replace (old file deleted), reject bad type/oversize, remove', async () => {
  const agent = request.agent(app);
  await registerUser(agent, 'avatar@example.com', 'avataruser');

  let res = await agent.post('/api/profile/picture').attach('image', PNG_BYTES, { filename: 'me.png', contentType: 'image/png' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const firstUrl = res.body.user.profilePicture;
  assert.match(firstUrl, /^\/uploads\/avatars\/.+\.png$/);
  const firstPath = path.join(UPLOADS_ROOT, firstUrl.replace('/uploads/', ''));
  assert.equal(fs.existsSync(firstPath), true);
  assert.deepEqual(fs.readFileSync(firstPath), PNG_BYTES);

  res = await request(app).get(firstUrl);
  assert.equal(res.status, 200);
  assert.equal(res.headers['content-type'], 'image/png');

  res = await agent.post('/api/profile/picture').attach('image', PNG_BYTES, { filename: 'me2.png', contentType: 'image/png' });
  assert.equal(res.status, 200);
  const secondUrl = res.body.user.profilePicture;
  assert.notEqual(secondUrl, firstUrl);
  assert.equal(fs.existsSync(firstPath), false, 'old avatar file should have been deleted');
  assert.equal(fs.existsSync(path.join(UPLOADS_ROOT, secondUrl.replace('/uploads/', ''))), true);

  res = await agent.post('/api/profile/picture').attach('image', Buffer.from('not an image'), { filename: 'virus.txt', contentType: 'text/plain' });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /JPEG|image/i);

  const big = Buffer.alloc(6 * 1024 * 1024, 1);
  res = await agent.post('/api/profile/picture').attach('image', big, { filename: 'huge.png', contentType: 'image/png' });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /large|5MB/i);

  res = await agent.post('/api/profile/picture');
  assert.equal(res.status, 400);

  assert.equal((await request(app).post('/api/profile/picture').attach('image', PNG_BYTES, { filename: 'x.png', contentType: 'image/png' })).status, 401);

  res = await agent.delete('/api/profile/picture');
  assert.equal(res.status, 200);
  assert.equal(res.body.user.profilePicture, '');
  assert.equal(fs.existsSync(path.join(UPLOADS_ROOT, secondUrl.replace('/uploads/', ''))), false);
});

test('meal item photo: upload, replace, 404s for wrong owner/date/item, path traversal is blocked', async () => {
  const agent = request.agent(app);
  await registerUser(agent, 'mealphoto@example.com', 'mealphotouser');

  let res = await agent.post('/api/nutrition/meals/items').send({ date: today, mealType: 'lunch', name: 'Grilled chicken bowl', servingQuantity: 1, calories: 450, protein: 40, carbs: 30, fat: 12 });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  const itemId = res.body.meals[0].items[0]._id;

  res = await agent.post(`/api/nutrition/meals/${today}/items/${itemId}/image`).attach('image', PNG_BYTES, { filename: 'lunch.png', contentType: 'image/png' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const item = res.body.meals[0].items[0];
  assert.match(item.imageUrl, /^\/uploads\/meals\/.+\.png$/);
  const firstPath = path.join(UPLOADS_ROOT, item.imageUrl.replace('/uploads/', ''));
  assert.equal(fs.existsSync(firstPath), true);

  res = await agent.post(`/api/nutrition/meals/${today}/items/${itemId}/image`).attach('image', PNG_BYTES, { filename: 'lunch2.png', contentType: 'image/png' });
  assert.equal(res.status, 200);
  assert.equal(fs.existsSync(firstPath), false);

  res = await agent.post(`/api/nutrition/meals/${today}/items/64b64b64b64b64b64b64b64b/image`).attach('image', PNG_BYTES, { filename: 'x.png', contentType: 'image/png' });
  assert.equal(res.status, 404);

  res = await agent.post(`/api/nutrition/meals/2020-01-01/items/${itemId}/image`).attach('image', PNG_BYTES, { filename: 'x.png', contentType: 'image/png' });
  assert.equal(res.status, 404);

  const other = request.agent(app);
  await registerUser(other, 'otherphoto@example.com', 'otherphotouser');
  res = await other.post(`/api/nutrition/meals/${today}/items/${itemId}/image`).attach('image', PNG_BYTES, { filename: 'x.png', contentType: 'image/png' });
  assert.equal(res.status, 404);

  res = await agent.post(`/api/nutrition/meals/${today}/items/not-an-id/image`).attach('image', PNG_BYTES, { filename: 'x.png', contentType: 'image/png' });
  assert.equal(res.status, 400);
});

test('deletePublicFile refuses to escape the uploads directory', async () => {
  const { deletePublicFile } = require('../src/utils/upload');
  const serverFile = path.join(UPLOADS_ROOT, '..', 'src', 'server.js');
  const existedBefore = fs.existsSync(serverFile);

  await assert.doesNotReject(() => deletePublicFile('/uploads/avatars/../../../src/server.js'));
  assert.equal(fs.existsSync(serverFile), existedBefore);

  await assert.doesNotReject(() => deletePublicFile('https://example.com/avatar.png'));
  await assert.doesNotReject(() => deletePublicFile(''));
});
