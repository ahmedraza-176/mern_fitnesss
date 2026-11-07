const WorkoutSession = require('../models/WorkoutSession');
const MealLog = require('../models/MealLog');
const ProgressEntry = require('../models/ProgressEntry');
const Goal = require('../models/Goal');
const PersonalRecord = require('../models/PersonalRecord');
const { sumMacros, round } = require('../services/stats.service');
const { percentComplete } = require('../services/goal.service');
const { toCsv } = require('../utils/csv');
const { addDays, rangeKeys, keyToDate } = require('../utils/dates');
const { todayOf } = require('../utils/userDate');

exports.summary = async (req, res) => {
  const { days } = req.valid.query;
  const userId = req.user._id;
  const today = todayOf(req.user);
  const from = addDays(today, -(days - 1));

  const [sessions, mealLogs, progress, goals, records] = await Promise.all([
    WorkoutSession.find({ userId, status: 'completed', dateKey: { $gte: from } }).sort({ dateKey: -1 }).select('name dateKey durationMinutes volumeKg totalSets newRecords').lean(),
    MealLog.find({ userId, date: { $gte: from } }).lean(),
    ProgressEntry.find({ userId, date: { $gte: keyToDate(from) } }).sort({ date: 1 }).lean(),
    Goal.find({ userId }).lean(),
    PersonalRecord.find({ userId }).sort({ achievedAt: -1 }).limit(10).lean()
  ]);

  const byDate = new Map(mealLogs.map((l) => [l.date, sumMacros(l.meals)]));
  const nutritionDays = rangeKeys(from, today).filter((d) => byDate.has(d)).map((date) => ({ date, ...byDate.get(date) }));
  const avg = (key) => (nutritionDays.length ? round(nutritionDays.reduce((s, d) => s + d[key], 0) / nutritionDays.length, 0) : 0);
  const weights = progress.filter((p) => p.weightKg != null);

  res.json({
    generatedAt: new Date().toISOString(),
    range: { from, to: today, days },
    user: { name: req.user.name, units: req.user.preferences?.units },
    workouts: {
      count: sessions.length,
      minutes: sessions.reduce((n, s) => n + (s.durationMinutes || 0), 0),
      volumeKg: round(sessions.reduce((n, s) => n + (s.volumeKg || 0), 0), 0),
      records: sessions.reduce((n, s) => n + (s.newRecords?.length || 0), 0),
      list: sessions
    },
    nutrition: { loggedDays: nutritionDays.length, averages: { calories: avg('calories'), protein: avg('protein'), carbs: avg('carbs'), fat: avg('fat') }, days: nutritionDays },
    progress: {
      startWeightKg: weights[0]?.weightKg ?? null,
      endWeightKg: weights[weights.length - 1]?.weightKg ?? null,
      entries: progress.map((p) => ({ date: p.date.toISOString().slice(0, 10), weightKg: p.weightKg, bodyFatPercent: p.bodyFatPercent }))
    },
    goals: goals.map((g) => ({ title: g.title, status: g.status, current: g.currentValue, target: g.targetValue, unit: g.unit, percent: percentComplete(g) })),
    records
  });
};

exports.exportCsv = async (req, res) => {
  const { type } = req.valid.params;
  const userId = req.user._id;
  let csv;

  if (type === 'workouts') {
    const sessions = await WorkoutSession.find({ userId, status: 'completed' }).sort({ dateKey: 1 }).lean();
    const rows = [];
    for (const s of sessions) {
      for (const ex of s.exercises) {
        ex.sets.forEach((set, i) => rows.push([s.dateKey, s.name, s.category, s.durationMinutes, ex.name, ex.muscleGroup, i + 1, set.reps, set.weightKg, set.completed, set.isPR ? 'yes' : '']));
      }
    }
    csv = toCsv(['Date', 'Workout', 'Category', 'Duration (min)', 'Exercise', 'Muscle group', 'Set', 'Reps', 'Weight (kg)', 'Completed', 'Personal record'], rows);
  } else if (type === 'nutrition') {
    const logs = await MealLog.find({ userId }).sort({ date: 1 }).lean();
    const rows = [];
    for (const log of logs) {
      for (const meal of log.meals) {
        for (const i of meal.items) {
          const q = i.servingQuantity;
          rows.push([log.date, meal.type, i.name, q, i.servingUnit, round(i.calories * q, 0), round(i.protein * q), round(i.carbs * q), round(i.fat * q)]);
        }
      }
    }
    csv = toCsv(['Date', 'Meal', 'Food', 'Servings', 'Serving unit', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)'], rows);
  } else {
    const entries = await ProgressEntry.find({ userId }).sort({ date: 1 }).lean();
    csv = toCsv(
      ['Date', 'Weight (kg)', 'Body fat (%)', 'Chest (cm)', 'Waist (cm)', 'Hips (cm)', 'Arm (cm)', 'Thigh (cm)', 'Metrics', 'Notes'],
      entries.map((e) => [e.date.toISOString().slice(0, 10), e.weightKg, e.bodyFatPercent, e.measurements?.chestCm, e.measurements?.waistCm, e.measurements?.hipsCm, e.measurements?.armCm, e.measurements?.thighCm,
        (e.metrics || []).map((m) => `${m.label}: ${m.value} ${m.unit}`.trim()).join('; '), e.notes])
    );
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="elevfit-${type}-${todayOf(req.user)}.csv"`);
  res.send(`\uFEFF${csv}`);     
};
