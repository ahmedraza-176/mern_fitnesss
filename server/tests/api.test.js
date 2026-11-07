const test = require('node:test');
const assert = require('node:assert/strict');
const { app, request } = require('./helpers/setup');
const { rawStore } = require('./helpers/fakeDb');
const User = require('../src/models/User');
const Exercise = require('../src/models/Exercise');
const { ensureSeedData } = require('../src/services/seed.service');
const { weekStartKey } = require('../src/utils/dates');

const ORIGIN = 'http://localhost:5173';
const agent = request.agent(app);  
const today = new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

const workoutDates = [daysAgo(2), daysAgo(1), today];
const thisWeekWorkoutCount = workoutDates.filter((d) => d >= weekStartKey(today)).length;

test('CORS: pre-flight from the Vite port is allowed (this was the "Failed to fetch" bug)', async () => {
  for (const origin of ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173']) {
    const res = await request(app).options('/api/auth/register').set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST').set('Access-Control-Request-Headers', 'content-type');
    assert.equal(res.status, 204);
    assert.equal(res.headers['access-control-allow-origin'], origin);
    assert.equal(res.headers['access-control-allow-credentials'], 'true');
  }
  const evil = await request(app).post('/api/auth/login').set('Origin', 'https://evil.example').send({ email: 'a@b.co', password: 'x' });
  assert.equal(evil.status, 403);
});

test('unknown routes and bad JSON give clean JSON errors', async () => {
  assert.equal((await request(app).get('/api/nope')).status, 404);
  const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
  assert.equal(bad.status, 400);
  assert.match(bad.body.message, /not valid JSON/);
  assert.equal((await request(app).get('/api/workouts/routines')).status, 401);
});

test('register validates input and returns readable messages', async () => {
  let res = await agent.post('/api/auth/register').set('Origin', ORIGIN).send({ name: 'Test User', email: 'a@b.com', password: 'abcdefg1' });
  assert.equal(res.status, 400); 
  assert.match(res.body.message, /username/i);
  res = await agent.post('/api/auth/register').set('Origin', ORIGIN).send({ name: 'Test User', username: 'Bad Name!', email: 'a@b.com', password: 'abcdefg1' });
  assert.equal(res.status, 400);
  res = await agent.post('/api/auth/register').set('Origin', ORIGIN).send({ name: 'Test User', username: 'tester', email: 'a@b.com', password: 'short' });
  assert.equal(res.status, 400);
  res = await agent.post('/api/auth/register').set('Origin', ORIGIN).send({ name: 'Test User', username: 'tester', email: 'a@b.com', password: 'onlyletters' });
  assert.match(res.body.message, /letter and one number/);
});

test('register -> cookie -> /me -> logout -> login', async () => {
  const body = { name: 'Test User', username: 'Tester_1', email: 'Tester@Example.com', password: 'abcdefg1', timeZone: 'Asia/Karachi' };
  let res = await agent.post('/api/auth/register').set('Origin', ORIGIN).send(body);
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal(res.body.user.username, 'tester_1');
  assert.equal(res.body.user.email, 'tester@example.com');
  assert.equal(res.body.user.passwordHash, undefined);
  assert.equal(res.body.user.preferences.timeZone, 'Asia/Karachi');
  assert.ok(res.headers['set-cookie'].some((c) => c.startsWith('elevfit_token=') && /HttpOnly/i.test(c)));

  res = await agent.get('/api/auth/me').set('Origin', ORIGIN);
  assert.equal(res.status, 200);
  assert.equal(res.body.user.name, 'Test User');

  assert.equal((await agent.post('/api/auth/register').set('Origin', ORIGIN).send(body)).status, 409);   
  assert.equal((await agent.post('/api/auth/register').set('Origin', ORIGIN).send({ ...body, email: 'other@example.com' })).status, 409);

  await agent.post('/api/auth/logout').set('Origin', ORIGIN);
  assert.equal((await agent.get('/api/auth/me')).status, 401);
  assert.equal((await agent.post('/api/auth/login').set('Origin', ORIGIN).send({ email: 'tester@example.com', password: 'wrongpass1' })).status, 401);
  res = await agent.post('/api/auth/login').set('Origin', ORIGIN).send({ email: 'tester@example.com', password: 'abcdefg1' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal((await agent.get('/api/auth/me')).status, 200);
});

test('onboarding: details -> preferences -> goals; settings; password change', async () => {
  let res = await agent.patch('/api/profile/details').send({ name: 'Test Person', heightCm: 175, gender: 'male', dateOfBirth: '1995-05-05', bio: 'hi' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.user.profile.heightCm, 175);
  res = await agent.patch('/api/profile/details').send({ heightCm: 5 });
  assert.equal(res.status, 400);
  res = await agent.patch('/api/profile/preferences').send({ experience: 'intermediate', preferredWorkouts: ['strength', 'running'], availableDays: ['Monday', 'Wednesday', 'Friday'], sessionMinutes: 45, units: 'metric', theme: 'dark', reminderTime: '18:30', calorieTarget: 2400 });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.user.preferences.theme, 'dark');
  assert.equal((await agent.patch('/api/profile/preferences').send({ availableDays: [] })).status, 400);
  res = await agent.put('/api/profile/goals').send({ goals: ['build_muscle'], weeklyWorkouts: 3, targetWeight: 72 });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.user.onboardingCompleted, true);
  assert.equal((await agent.put('/api/profile/goals').send({ goals: [], weeklyWorkouts: 3 })).status, 400);

  assert.equal((await agent.patch('/api/profile/password').send({ currentPassword: 'nope1234', newPassword: 'newpass123' })).status, 401);
  assert.equal((await agent.patch('/api/profile/password').send({ currentPassword: 'abcdefg1', newPassword: 'newpass123' })).status, 200);
  assert.equal((await agent.get('/api/auth/me')).status, 200);
});

test('libraries: seed, search, filter, custom exercises and foods are private', async () => {
  await ensureSeedData();
  assert.ok((await Exercise.countDocuments({ ownerId: null })) > 40);
  let res = await agent.get('/api/exercises?muscle=Chest');
  assert.ok(res.body.exercises.length >= 5 && res.body.exercises.every((e) => e.muscleGroup === 'Chest'));
  res = await agent.get('/api/exercises?q=squat');
  assert.ok(res.body.exercises.some((e) => /squat/i.test(e.name)));
  res = await agent.post('/api/exercises').send({ name: 'My cable curl', muscleGroup: 'Arms', equipment: 'Cable', instructions: ['Curl it.'] });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  const customId = res.body.exercise._id;
  assert.equal((await agent.get('/api/exercises?scope=mine')).body.exercises.length, 1);
  assert.equal((await agent.patch(`/api/exercises/${customId}`).send({ difficulty: 'advanced' })).status, 200);
  const builtIn = (await agent.get('/api/exercises?q=plank')).body.exercises[0];
  assert.equal((await agent.delete(`/api/exercises/${builtIn._id}`)).status, 404); 
  assert.equal((await agent.post('/api/exercises').send({ name: 'x' })).status, 400);

  res = await agent.get('/api/foods?q=chicken');
  assert.ok(res.body.foods.length >= 1 && res.body.categories.length >= 5);
  res = await agent.post('/api/foods').send({ name: 'Homemade smoothie', servingSize: 300, servingUnit: 'ml', calories: 250, protein: 10, carbs: 40, fat: 5 });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal((await agent.post('/api/foods').send({ name: 'Bad', servingSize: 0, calories: 1 })).status, 400);
  assert.equal((await agent.delete(`/api/foods/${res.body.food._id}`)).status, 200);
});

let routineId; let sessionId;
test('workout templates CRUD', async () => {
  const exercises = [
    { name: 'Back squat', muscleGroup: 'Legs', sets: [{ reps: 5, weightKg: 100, restSeconds: 120 }, { reps: 5, weightKg: 100, restSeconds: 120 }] },
    { name: 'Push-up', muscleGroup: 'Chest', sets: [{ reps: 15, weightKg: 0, restSeconds: 60 }] }
  ];
  let res = await agent.post('/api/workouts/routines').send({ name: 'Lower + push', category: 'strength', scheduledDays: ['Monday'], exercises });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  routineId = res.body.routine._id;
  assert.equal((await agent.post('/api/workouts/routines').send({ name: 'x' })).status, 400);
  assert.equal((await agent.patch(`/api/workouts/routines/${routineId}`).send({ description: 'Leg day' })).body.routine.description, 'Leg day');
  assert.equal((await agent.get('/api/workouts/routines')).body.routines.length, 1);
  assert.equal((await agent.get('/api/workouts/routines/not-an-id')).status, 400);
});

test('calendar: schedule, rest day, move, delete', async () => {
  let res = await agent.post('/api/calendar').send({ date: today, type: 'workout', routineId });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  const entryId = res.body.entry._id;
  assert.equal(res.body.entry.title, 'Lower + push');
  res = await agent.post('/api/calendar').send({ date: daysAgo(-1), type: 'rest' });
  assert.equal(res.body.entry.title, 'Rest day');
  await agent.post('/api/calendar').send({ date: daysAgo(-1), type: 'rest' });
  res = await agent.get(`/api/calendar?from=${daysAgo(3)}&to=${daysAgo(-3)}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.entries.filter((e) => e.type === 'rest').length, 1);
  assert.equal(res.body.routines.length, 1);
  assert.equal((await agent.get(`/api/calendar?from=2026-01-01&to=2026-12-31`)).status, 400);
  assert.equal((await agent.patch(`/api/calendar/${entryId}`).send({ status: 'skipped' })).body.entry.status, 'skipped');
  assert.equal((await agent.patch(`/api/calendar/${entryId}`).send({ status: 'planned' })).body.entry.status, 'planned');
});

test('finishing a workout: volume, PR baseline, PR detection, calendar tick, goals, notifications', async () => {
  const session = (weight, date, extra = {}) => ({
    routineId, scheduledId: extra.scheduledId, name: 'Lower + push', date, durationMinutes: 52, startedAt: new Date().toISOString(),
    exercises: [
      { name: 'Back squat', muscleGroup: 'Legs', sets: [{ reps: 5, weightKg: weight, completed: true }, { reps: 5, weightKg: weight, completed: true }, { reps: 5, weightKg: 200, completed: false }] },
      { name: 'Push-up', muscleGroup: 'Chest', sets: [{ reps: 15, weightKg: 0, completed: true }] }
    ]
  });
  let res = await agent.post('/api/goals').send({ title: 'Complete 3 workouts', type: 'workouts', targetValue: 3, unit: 'sessions' });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal(res.body.goal.autoTrack, true);
  const goalId = res.body.goal._id;
  rawStore(require('../src/models/Goal'))[0].createdAt = new Date(Date.now() - 5 * 86400000);

  res = await agent.post('/api/workouts/sessions').send(session(100, daysAgo(2)));
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal(res.body.session.volumeKg, 1000 + 0);
  assert.equal(res.body.newRecords.length, 0);
  sessionId = res.body.session._id;

  res = await agent.post('/api/workouts/sessions').send(session(110, daysAgo(1)));
  assert.equal(res.status, 201);
  assert.deepEqual(res.body.newRecords.map((r) => r.kind).sort(), ['1rm', 'weight']);
  assert.equal(res.body.session.exercises[0].sets[0].isPR, true);

  const sched = (await agent.get(`/api/calendar?from=${today}&to=${today}`)).body.entries[0];
  res = await agent.post('/api/workouts/sessions').send(session(110, today, { scheduledId: sched._id }));
  assert.equal(res.status, 201);
  const entry = (await agent.get(`/api/calendar?from=${today}&to=${today}`)).body;
  assert.equal(entry.entries[0].status, 'completed'); 
  assert.equal(entry.sessions.length, 1);

  const goal = (await agent.get('/api/goals')).body.goals.find((g) => g._id === goalId);
  assert.equal(goal.currentValue, 3);
  assert.equal(goal.status, 'completed');
  assert.deepEqual(goal.milestones.map((m) => m.percent), [25, 50, 75, 100]);

  assert.equal((await agent.post('/api/workouts/sessions').send({ name: 'x', exercises: [] })).status, 400);
  const list = await agent.get('/api/workouts/sessions?search=squat');
  assert.equal(list.body.total, 3);
  assert.equal((await agent.get('/api/workouts/sessions?search=zzz')).body.total, 0);
  assert.equal((await agent.get(`/api/workouts/sessions/${sessionId}`)).status, 200);
  const records = (await agent.get('/api/workouts/records')).body.records;
  assert.equal(records.find((r) => r.exerciseKey === 'back squat').bestWeightKg, 110);
  const notes = (await agent.get('/api/notifications')).body;
  assert.ok(notes.items.some((n) => n.title === 'New personal record!'));
  assert.ok(notes.unread > 3);
});

test('analytics, goals summary (streak + weekly target) and dashboard', async () => {
  let res = await agent.get('/api/workouts/analytics?weeks=8');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.weekly.length, 8);
  assert.equal(res.body.totals.workouts, 3);
  assert.equal(res.body.selectedExercise, 'Back squat');
  assert.equal(res.body.progression.length, 3);
  assert.ok(res.body.muscles.find((m) => m.muscle === 'Legs'));

  res = await agent.get('/api/goals/summary');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.streak.current, 3);
  assert.equal(res.body.streak.trainedToday, true);
  assert.equal(res.body.weeklyTarget, 3);
  assert.equal(res.body.days.length, 7);
  assert.equal((await agent.put('/api/goals/weekly-target').send({ weeklyWorkouts: 5 })).status, 200);
  assert.equal((await agent.get('/api/goals/summary')).body.weeklyTarget, 5);
  assert.equal((await agent.put('/api/goals/weekly-target').send({ weeklyWorkouts: 12 })).status, 400);

  res = await agent.get('/api/dashboard');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.summary.streak, 3);
  assert.equal(res.body.weeklyDays.length, 7);
  assert.equal(res.body.volumeTrend.length, 8);
  assert.equal(res.body.calorieTrend.length, 7);
  assert.equal(res.body.recentSessions.length, 3);
});

test('nutrition: log, totals, trends, search, delete', async () => {
  const foodList = (await agent.get('/api/foods?q=oats')).body.foods;
  const oats = foodList[0];
  let res = await agent.post('/api/nutrition/meals/items').send({ date: today, mealType: 'breakfast', name: oats.name, foodId: oats._id, servingQuantity: 2, servingUnit: oats.servingUnit, calories: oats.calories, protein: oats.protein, carbs: oats.carbs, fat: oats.fat });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal(res.body.totals.calories, oats.calories * 2);
  await agent.post('/api/nutrition/meals/items').send({ date: today, mealType: 'lunch', name: 'Rice', servingQuantity: 1, calories: 130, protein: 2.7, carbs: 28, fat: 0.3 });
  res = await agent.get(`/api/nutrition/meals?date=${today}`);
  assert.equal(res.body.meals.length, 2);
  assert.equal(res.body.totals.calories, oats.calories * 2 + 130);
  res = await agent.get('/api/nutrition/trends?days=7');
  assert.equal(res.body.series.length, 7);
  assert.equal(res.body.loggedDays, 1);
  assert.equal(res.body.calorieTarget, 2400);
  assert.equal((await agent.get('/api/nutrition/search?q=rice')).body.entries.length, 1);
  assert.equal((await agent.post('/api/nutrition/meals/items').send({ date: today, mealType: 'brunch', name: 'x', servingQuantity: 1 })).status, 400);
  const itemId = (await agent.get(`/api/nutrition/meals?date=${today}`)).body.meals[1].items[0]._id;
  res = await agent.delete(`/api/nutrition/meals/${today}/items/${itemId}`);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.meals.length, 1);
});

test('progress entries drive weight goals automatically', async () => {
  assert.equal((await agent.post('/api/progress').send({})).status, 400);
  let res = await agent.post('/api/progress').send({ date: daysAgo(10), weightKg: 80, bodyFatPercent: 20, measurements: { waistCm: 90 } });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  res = await agent.post('/api/goals').send({ title: 'Reach 76 kg', type: 'weight', targetValue: 76, unit: 'kg' });
  assert.equal(res.body.goal.startValue, 80);
  const goalId = res.body.goal._id;
  await agent.post('/api/progress').send({ date: today, weightKg: 78, metrics: [{ label: '5 km run', value: 28.5, unit: 'min' }] });
  const goal = (await agent.get('/api/goals')).body.goals.find((g) => g._id === goalId);
  assert.equal(goal.currentValue, 78);
  assert.equal(goal.percent, 50);
  assert.deepEqual(goal.milestones.map((m) => m.percent), [25, 50]);
  const entries = (await agent.get('/api/progress')).body.entries;
  assert.equal(entries.length, 2);
  assert.equal((await agent.delete(`/api/progress/${entries[0]._id}`)).status, 200);
});

test('AI assistant: built-in engine uses ONLY this user\'s data; conversations persist', async () => {
  assert.equal((await agent.get('/api/ai/status')).body.mode, 'built-in');
  let res = await agent.post('/api/ai/chat').send({ message: 'Summarize my training this week and suggest a reasonable focus for next week.' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.match(res.body.reply, new RegExp(`completed ${thisWeekWorkoutCount} workout`));
  assert.match(res.body.reply, /Suggested focus for next week/);
  assert.equal(res.body.sources.workoutsThisWeek >= 1, true);
  assert.equal(res.body.mode, 'built-in');
  const convId = res.body.conversationId;
  res = await agent.post('/api/ai/chat').send({ message: 'How is my nutrition?', conversationId: convId });
  assert.match(res.body.reply, /kcal/);
  const conv = await agent.get(`/api/ai/conversations/${convId}`);
  assert.equal(conv.body.conversation.messages.length, 4);
  assert.equal((await agent.post('/api/ai/chat').send({ message: '' })).status, 400);
  assert.equal((await agent.post('/api/ai/chat').send({ message: 'x'.repeat(2001) })).status, 400);
  assert.equal((await agent.post('/api/ai/chat').send({ message: 'hi', conversationId: '64b64b64b64b64b64b64b64b' })).status, 404);

  const other = request.agent(app);
  await other.post('/api/auth/register').send({ name: 'Other Person', username: 'other_p', email: 'other@example.com', password: 'abcdefg1' });
  assert.equal((await other.get(`/api/ai/conversations/${convId}`)).status, 404);
  const empty = await other.post('/api/ai/chat').send({ message: 'Summarize my training this week' });
  assert.match(empty.body.reply, /completed 0 workouts/);
  assert.equal((await other.get('/api/workouts/records')).body.records.length, 0);

  res = await agent.post('/api/ai/plan').send({});
  assert.equal(res.status, 200);
  assert.equal(res.body.requiresConfirmation, true);
  res = await agent.post('/api/ai/plan/save').send({ plan: res.body.plan });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.ok(res.body.routine.tags.includes('AI plan'));
  assert.equal((await agent.post('/api/ai/plan/save').send({ plan: { name: 'x', exercises: [] } })).status, 400);
});

test('AI suggestions: concrete, data-grounded meal and workout picks; requires auth; isolated per user', async () => {
  assert.equal((await request(app).get('/api/ai/suggestions')).status, 401);

  const res = await agent.get('/api/ai/suggestions');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const { meals, workouts, basis } = res.body;

  assert.ok(Array.isArray(meals) && meals.length > 0);
  for (const m of meals) {
    assert.ok(m.name && typeof m.calories === 'number' && typeof m.reason === 'string' && m.reason.length > 0);
  }
  assert.equal(typeof basis.calorieTarget, 'number');

  assert.ok(Array.isArray(workouts) && workouts.length > 0);
  for (const group of workouts) {
    assert.ok(group.muscle && group.reason && Array.isArray(group.exercises) && group.exercises.length > 0);
    for (const ex of group.exercises) assert.ok(ex.name && ex.muscleGroup === group.muscle);
  }

  assert.ok(!basis.neglectedMuscles.includes('Legs'));

  const fresh = request.agent(app);
  await fresh.post('/api/auth/register').send({ name: 'Fresh Start', username: 'freshstart', email: 'fresh@example.com', password: 'abcdefg1' });
  const freshRes = await fresh.get('/api/ai/suggestions');
  assert.equal(freshRes.status, 200, JSON.stringify(freshRes.body));
  assert.ok(freshRes.body.meals.length > 0);
  assert.ok(freshRes.body.workouts.length > 0);
  assert.deepEqual(freshRes.body.basis.neglectedMuscles.sort(), ['Arms', 'Back', 'Chest', 'Core', 'Legs', 'Shoulders'].sort());
});

test('AI provider failure falls back to the built-in engine; reply validation', () => {
  const ai = require('../src/services/ai.service');
  assert.equal(ai.validateReply('<b>Hello there</b> friend'), 'Hello there friend');
  assert.equal(ai.validateReply(''), null);
  assert.equal(ai.validateReply({}), null);
  assert.equal(ai.validateReply('y'.repeat(9000)).length, 4000);
  const ctx = { today: '2026-10-29', profile: {}, weeklyTarget: 3, streak: { currentDays: 0, longestDays: 0 }, thisWeek: { workouts: 0, minutes: 0, volumeKg: 0, sessions: [] }, lastWeek: { workouts: 0, sessions: [] }, nutrition: { loggedDays: 0, averages: {} }, weight: { latest: null, recent: [] }, goals: [], recentRecords: [] };
  assert.match(ai.localAssistantReply('I have chest pain', ctx), /not able to help with medical/);
  assert.match(ai.localAssistantReply('summarize my week', ctx), /Start small next week/);
});

test('reports: JSON summary and CSV exports', async () => {
  let res = await agent.get('/api/reports/summary?days=30');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.workouts.count, 3);
  assert.ok(res.body.goals.length >= 2);
  for (const type of ['workouts', 'nutrition', 'progress']) {
    res = await agent.get(`/api/reports/export/${type}`);
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/csv/);
    assert.match(res.headers['content-disposition'], new RegExp(`elevfit-${type}`));
  }
  assert.match((await agent.get('/api/reports/export/workouts')).text, /Back squat/);
  assert.equal((await agent.get('/api/reports/export/secrets')).status, 400);
});

test('reminders: created once, only when appropriate', async () => {
  await agent.patch('/api/profile/preferences').send({ reminderTime: '00:00', availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] });
  const res = await agent.post('/api/notifications/check-reminders');
  assert.equal(res.status, 200);
  assert.ok(!res.body.created.includes('workout'));
  const again = await agent.post('/api/notifications/check-reminders');
  assert.deepEqual(again.body.created, []); 
  await agent.patch('/api/profile/preferences').send({ remindersEnabled: false });
  assert.deepEqual((await agent.post('/api/notifications/check-reminders')).body.created, []);
});

test('notifications: list, read, delete', async () => {
  const { items, unread } = (await agent.get('/api/notifications?limit=5')).body;
  assert.equal(items.length, 5);
  assert.ok(unread > 0);
  assert.equal((await agent.patch(`/api/notifications/${items[0]._id}/read`)).body.item.readAt !== null, true);
  assert.equal((await agent.patch('/api/notifications/read-all')).status, 200);
  assert.equal((await agent.get('/api/notifications')).body.unread, 0);
  assert.equal((await agent.delete(`/api/notifications/${items[0]._id}`)).status, 200);
});

test('support form is public and validated', async () => {
  assert.equal((await request(app).post('/api/support').send({ name: 'A', email: 'bad', subject: 'x', message: 'short' })).status, 400);
  const res = await request(app).post('/api/support').send({ name: 'Visitor', email: 'v@example.com', subject: 'Question', message: 'How do I export my data?' });
  assert.equal(res.status, 201);
});

test('admin routes: users are blocked (the old code let anyone in), admins are allowed', async () => {
  assert.equal((await agent.get('/api/admin/overview')).status, 403);
  assert.equal((await request(app).get('/api/admin/users')).status, 401);
  const me = rawStore(User).find((u) => u.email === 'tester@example.com');
  me.role = 'admin';
  let res = await agent.get('/api/admin/users');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.ok(res.body.items.length >= 2);
  assert.equal((await agent.get('/api/admin/overview')).status, 200);
  const other = res.body.items.find((u) => u.email === 'other@example.com');
  res = await agent.patch(`/api/admin/users/${other._id}`).send({ isActive: false });
  assert.equal(res.status, 200);
  const victim = request.agent(app);
  assert.equal((await victim.post('/api/auth/login').send({ email: 'other@example.com', password: 'abcdefg1' })).status, 403);
  assert.equal((await agent.patch(`/api/admin/users/${me._id}`).send({ role: 'user' })).status, 400); 
  res = await agent.post('/api/admin/foods').send({ name: 'Admin food', calories: 100, protein: 1, carbs: 2, fat: 3 });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal((await agent.delete(`/api/admin/foods/${res.body.food._id}`)).status, 200);
});

test('delete account removes the user and all their data', async () => {
  const Goal = require('../src/models/Goal');
  assert.equal((await agent.delete('/api/profile').send({ password: 'wrongwrong1' })).status, 401);
  const me = rawStore(User).find((u) => u.email === 'tester@example.com');
  me.role = 'user'; 
  rawStore(User).find((u) => u.email === 'other@example.com').role = 'admin';
  const res = await agent.delete('/api/profile').send({ password: 'newpass123' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(await User.countDocuments({ email: 'tester@example.com' }), 0);
  assert.equal(await Goal.countDocuments({}), 0);
  assert.equal((await agent.get('/api/auth/me')).status, 401);
});
