const WorkoutSession = require('../models/WorkoutSession');
const ScheduledWorkout = require('../models/ScheduledWorkout');
const MealLog = require('../models/MealLog');
const ProgressEntry = require('../models/ProgressEntry');
const Goal = require('../models/Goal');
const PersonalRecord = require('../models/PersonalRecord');
const { sumMacros, computeStreaks, weeklyBuckets, weekDays, sessionsPerWeek } = require('../services/stats.service');
const { percentComplete } = require('../services/goal.service');
const { addDays, weekStartKey, rangeKeys } = require('../utils/dates');
const { todayOf } = require('../utils/userDate');

exports.overview = async (req, res) => {
  const user = req.user;
  const userId = user._id;
  const today = todayOf(user);
  const weekStart = weekStartKey(today);
  const weeklyTarget = user.goals?.[0]?.weeklyWorkouts || 3;

  const [sessions, allDays, mealLogs, weights, goals, recent, todayPlan, records] = await Promise.all([
    WorkoutSession.find({ userId, status: 'completed', dateKey: { $gte: addDays(weekStart, -49) } }).select('dateKey durationMinutes volumeKg').lean(),
    WorkoutSession.distinct('dateKey', { userId, status: 'completed' }),
    MealLog.find({ userId, date: { $gte: addDays(today, -6), $lte: today } }).lean(),
    ProgressEntry.find({ userId, weightKg: { $ne: null } }).sort({ date: -1 }).limit(12).select('date weightKg').lean(),
    Goal.find({ userId, status: 'active' }).sort({ deadline: 1 }).limit(4).lean(),
    WorkoutSession.find({ userId, status: 'completed' }).sort({ dateKey: -1, startedAt: -1 }).limit(5)
      .select('name dateKey durationMinutes volumeKg totalSets newRecords').lean(),
    ScheduledWorkout.find({ userId, dateKey: today }).lean(),
    PersonalRecord.find({ userId }).sort({ achievedAt: -1 }).limit(3).lean()
  ]);

  const thisWeek = sessions.filter((s) => s.dateKey >= weekStart);
  const streak = computeStreaks(allDays, today);
  const byDate = new Map(mealLogs.map((l) => [l.date, sumMacros(l.meals)]));
  const calorieTrend = rangeKeys(addDays(today, -6), today).map((date) => ({ date, calories: byDate.get(date)?.calories || 0 }));
  const macros = byDate.get(today) || { calories: 0, protein: 0, carbs: 0, fat: 0 };

  res.json({
    user: { name: user.name, preferences: user.preferences },
    today,
    summary: {
      workoutsThisWeek: thisWeek.length,
      weeklyTarget,
      minutesThisWeek: thisWeek.reduce((n, s) => n + (s.durationMinutes || 0), 0),
      volumeThisWeek: Math.round(thisWeek.reduce((n, s) => n + (s.volumeKg || 0), 0)),
      caloriesToday: macros.calories,
      calorieTarget: user.preferences?.calorieTarget || 2200,
      latestWeightKg: weights[0]?.weightKg ?? null,
      streak: streak.current,
      longestStreak: streak.longest,
      activeGoals: goals.length,
      sessionsByWeek: sessionsPerWeek(allDays)[weekStart] || 0
    },
    weeklyDays: weekDays(sessions, weekStart).map((d) => ({ ...d, isToday: d.date === today })),
    volumeTrend: weeklyBuckets(sessions, 8, today),
    calorieTrend,
    macros,
    weightTrend: weights.slice().reverse().map((w) => ({ date: w.date.toISOString().slice(0, 10), weightKg: w.weightKg })),
    goals: goals.map((g) => ({ ...g, percent: percentComplete(g) })),
    recentSessions: recent,
    todayPlan,
    recentRecords: records
  });
};
