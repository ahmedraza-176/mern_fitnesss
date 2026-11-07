const { addDays, weekStartKey, rangeKeys } = require('../utils/dates');

const round = (value, decimals = 1) => {
  const factor = 10 ** decimals;
  return Math.round((Number(value) || 0) * factor) / factor;
};

const estimate1RM = (weight, reps) => (weight > 0 && reps >= 1 ? round(weight * (1 + reps / 30), 1) : 0);

function sessionVolume(exercises = []) {
  return round(exercises.reduce((total, ex) => total + (ex.sets || []).reduce((sum, set) => (
    set.completed === false ? sum : sum + (Number(set.reps) || 0) * (Number(set.weightKg) || 0)
  ), 0), 0), 1);
}

function countCompletedSets(exercises = []) {
  return exercises.reduce((total, ex) => total + (ex.sets || []).filter((set) => set.completed !== false && (set.reps > 0 || set.weightKg > 0)).length, 0);
}

function sumMacros(meals = []) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const meal of meals) {
    for (const item of meal.items || []) {
      const quantity = Number(item.servingQuantity) || 1;
      for (const key of Object.keys(totals)) totals[key] += (Number(item[key]) || 0) * quantity;
    }
  }
  return { calories: round(totals.calories, 0), protein: round(totals.protein), carbs: round(totals.carbs), fat: round(totals.fat) };
}

function computeStreaks(dayKeys, today) {
  const days = new Set(dayKeys);
  let cursor = days.has(today) ? today : days.has(addDays(today, -1)) ? addDays(today, -1) : null;
  let current = 0;
  while (cursor && days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let previous = null;
  for (const key of [...days].sort()) {
    run = previous && addDays(previous, 1) === key ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = key;
  }
  return { current, longest, trainedToday: days.has(today) };
}

function sessionsPerWeek(dayKeys) {
  const counts = {};
  for (const key of dayKeys) {
    const week = weekStartKey(key);
    counts[week] = (counts[week] || 0) + 1;
  }
  return counts;
}

function weeklyTargetStreak(dayKeys, weeklyTarget, today) {
  if (!weeklyTarget) return 0;
  const counts = sessionsPerWeek(dayKeys);
  let week = weekStartKey(today);

  if ((counts[week] || 0) < weeklyTarget) week = addDays(week, -7);
  let streak = 0;
  while ((counts[week] || 0) >= weeklyTarget && streak < 520) {
    streak += 1;
    week = addDays(week, -7);
  }
  return streak;
}

function weeklyBuckets(sessions, weeks, today) {
  const firstWeek = addDays(weekStartKey(today), -7 * (weeks - 1));
  const buckets = [];
  for (let i = 0; i < weeks; i += 1) {
    const start = addDays(firstWeek, i * 7);
    buckets.push({ weekStart: start, workouts: 0, volume: 0, minutes: 0 });
  }
  const byStart = new Map(buckets.map((bucket) => [bucket.weekStart, bucket]));
  for (const session of sessions) {
    const bucket = byStart.get(weekStartKey(session.dateKey));
    if (!bucket) continue;
    bucket.workouts += 1;
    bucket.volume += session.volumeKg || 0;
    bucket.minutes += session.durationMinutes || 0;
  }
  return buckets.map((b) => ({ ...b, volume: round(b.volume, 0) }));
}

function weekDays(sessions, weekStart) {
  return rangeKeys(weekStart, addDays(weekStart, 6)).map((date) => {
    const todays = sessions.filter((s) => s.dateKey === date);
    return { date, workouts: todays.length, minutes: todays.reduce((sum, s) => sum + (s.durationMinutes || 0), 0) };
  });
}

function muscleDistribution(sessions) {
  const sets = {};
  for (const session of sessions) {
    for (const ex of session.exercises || []) {
      const done = (ex.sets || []).filter((s) => s.completed !== false).length;
      if (done) sets[ex.muscleGroup || 'Full body'] = (sets[ex.muscleGroup || 'Full body'] || 0) + done;
    }
  }
  return Object.entries(sets).map(([muscle, count]) => ({ muscle, sets: count })).sort((a, b) => b.sets - a.sets);
}

function detectRecords(existing, exercises) {
  const updates = new Map();
  const newRecords = [];
  const flaggedSets = [];

  exercises.forEach((exercise, exerciseIndex) => {
    const key = exercise.name.trim().toLowerCase();
    const before = existing.get(key);
    const next = { ...(before || { best1RM: 0, bestWeightKg: 0, bestWeightReps: 0, maxReps: 0 }), exerciseKey: key, exerciseName: exercise.name.trim() };
    const improved = {};
    (exercise.sets || []).forEach((set, setIndex) => {
      if (set.completed === false) return;
      const reps = Number(set.reps) || 0;
      const weight = Number(set.weightKg) || 0;
      if (weight > 0 && reps >= 1) {
        const oneRm = estimate1RM(weight, reps);
        if (oneRm > next.best1RM) { next.best1RM = oneRm; improved['1rm'] = { value: oneRm, setIndex }; }
        if (weight > next.bestWeightKg) { next.bestWeightKg = weight; next.bestWeightReps = reps; improved.weight = { value: weight, setIndex }; }
      } else if (weight === 0 && reps > next.maxReps) {
        next.maxReps = reps;
        improved.reps = { value: reps, setIndex };
      }
    });

    if (!Object.keys(improved).length) return;
    updates.set(key, next);
    if (!before) return;
    const previousValue = { '1rm': before.best1RM, weight: before.bestWeightKg, reps: before.maxReps };
    for (const [kind, info] of Object.entries(improved)) {
      if (!previousValue[kind]) continue;
      newRecords.push({ exercise: exercise.name.trim(), kind, value: info.value, previous: previousValue[kind] });
      flaggedSets.push({ exerciseIndex, setIndex: info.setIndex });
    }
  });

  return { updates, newRecords, flaggedSets };
}

module.exports = {
  round, estimate1RM, sessionVolume, countCompletedSets, sumMacros, computeStreaks,
  sessionsPerWeek, weeklyTargetStreak, weeklyBuckets, weekDays, muscleDistribution, detectRecords
};
