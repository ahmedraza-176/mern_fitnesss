process.env.JWT_SECRET = 'test-secret';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../src/services/stats.service');
const D = require('../src/utils/dates');
const { percentComplete, applyMilestones } = require('../src/services/goal.service');

test('dayKey uses the USER time zone, not UTC', () => {
  const instant = new Date('2026-10-28T22:30:00Z');  
  assert.equal(D.dayKey(instant, 'UTC'), '2026-10-28');
  assert.equal(D.dayKey(instant, 'Asia/Karachi'), '2026-10-29');
  assert.equal(D.dayKey(instant, 'Not/AZone'), '2026-10-28'); 
});

test('week helpers are Monday based', () => {
  assert.equal(D.weekStartKey('2026-10-29'), '2026-10-26'); 
  assert.equal(D.weekStartKey('2026-11-01'), '2026-10-26');
  assert.equal(D.addDays('2026-10-31', 2), '2026-11-02');
  assert.equal(D.rangeKeys('2026-10-30', '2026-11-02').length, 4);
  assert.equal(D.isDayKey('2026-02-30'), false);
});

test('volume counts only completed sets', () => {
  const exercises = [{ sets: [{ reps: 10, weightKg: 50 }, { reps: 8, weightKg: 60, completed: false }, { reps: 5, weightKg: 100, completed: true }] }];
  assert.equal(S.sessionVolume(exercises), 1000);
  assert.equal(S.countCompletedSets(exercises), 2);
});

test('macros multiply per-serving values by the quantity', () => {
  const meals = [{ items: [{ calories: 100, protein: 10, carbs: 5, fat: 2, servingQuantity: 2 }, { calories: 50, protein: 1, carbs: 10, fat: 0, servingQuantity: 1 }] }];
  assert.deepEqual(S.sumMacros(meals), { calories: 250, protein: 21, carbs: 20, fat: 4 });
});

test('streak: alive when trained yesterday, broken after a gap', () => {
  const today = '2026-10-29';
  assert.deepEqual(S.computeStreaks(['2026-10-27', '2026-10-28', '2026-10-29'], today), { current: 3, longest: 3, trainedToday: true });
  assert.equal(S.computeStreaks(['2026-10-27', '2026-10-28'], today).current, 2);          // not trained yet today
  assert.equal(S.computeStreaks(['2026-10-26', '2026-10-27'], today).current, 0);          // missed yesterday
  assert.equal(S.computeStreaks(['2026-10-01', '2026-10-02', '2026-10-03', '2026-10-10'], today).longest, 3);
  assert.deepEqual(S.computeStreaks([], today), { current: 0, longest: 0, trainedToday: false });
});

test('weekly target streak ignores an unfinished current week', () => {
  const today = '2026-10-29';                                                              // Thursday
  const lastTwoWeeks = ['2026-10-12', '2026-10-14', '2026-10-19', '2026-10-21', '2026-10-23']; // 2 + 3 sessions
  assert.equal(S.weeklyTargetStreak(lastTwoWeeks, 2, today), 2);
  assert.equal(S.weeklyTargetStreak(lastTwoWeeks, 3, today), 1);                           // only last week had 3 (the week before had 2)
  assert.equal(S.weeklyTargetStreak([...lastTwoWeeks, '2026-10-26', '2026-10-27'], 2, today), 3); // current week already met
});

test('weekly buckets cover the requested number of weeks', () => {
  const buckets = S.weeklyBuckets([{ dateKey: '2026-10-27', volumeKg: 500, durationMinutes: 40 }, { dateKey: '2026-10-05', volumeKg: 100, durationMinutes: 20 }], 4, '2026-10-29');
  assert.equal(buckets.length, 4);
  assert.equal(buckets[3].weekStart, '2026-10-26');
  assert.equal(buckets[3].workouts, 1);
  assert.equal(buckets[0].weekStart, '2026-10-05');
  assert.equal(buckets[0].volume, 100);
});

test('personal records: baseline is silent, improvements are flagged', () => {
  const squat = (weight, reps) => [{ name: 'Squat', sets: [{ reps, weightKg: weight, completed: true }] }];
  // First ever squat -> stored as baseline, not announced as a PR.
  let result = S.detectRecords(new Map(), squat(100, 5));
  assert.equal(result.newRecords.length, 0);
  const stored = new Map([['squat', result.updates.get('squat')]]);
  assert.equal(stored.get('squat').bestWeightKg, 100);
  // Heavier -> a 1RM record and a weight record.
  result = S.detectRecords(stored, squat(110, 5));
  assert.deepEqual(result.newRecords.map((r) => r.kind).sort(), ['1rm', 'weight']);
  assert.deepEqual(result.flaggedSets[0], { exerciseIndex: 0, setIndex: 0 });
  // Same or lighter -> nothing.
  assert.equal(S.detectRecords(stored, squat(90, 5)).newRecords.length, 0);
  // Bodyweight reps record.
  const pushups = new Map([['push-up', { best1RM: 0, bestWeightKg: 0, bestWeightReps: 0, maxReps: 20 }]]);
  result = S.detectRecords(pushups, [{ name: 'Push-up', sets: [{ reps: 25, weightKg: 0 }] }]);
  assert.deepEqual(result.newRecords, [{ exercise: 'Push-up', kind: 'reps', value: 25, previous: 20 }]);
});

test('goal percent works for increasing and decreasing goals', () => {
  assert.equal(percentComplete({ startValue: 0, currentValue: 5, targetValue: 20 }), 25);
  assert.equal(percentComplete({ startValue: 80, currentValue: 75, targetValue: 70 }), 50);   // losing weight
  assert.equal(percentComplete({ startValue: 80, currentValue: 85, targetValue: 70 }), 0);    // wrong direction never negative
  assert.equal(percentComplete({ startValue: 0, currentValue: 30, targetValue: 20 }), 100);
});

test('milestones are only added once and complete the goal at 100%', () => {
  const goal = { startValue: 0, currentValue: 10, targetValue: 20, status: 'active', milestones: [] };
  assert.deepEqual(applyMilestones(goal), [25, 50]);
  assert.deepEqual(applyMilestones(goal), []);                                                 // already recorded
  goal.currentValue = 20;
  assert.deepEqual(applyMilestones(goal), [75, 100]);
  assert.equal(goal.status, 'completed');
});
