const Goal = require('../models/Goal');
const ProgressEntry = require('../models/ProgressEntry');
const WorkoutSession = require('../models/WorkoutSession');
const User = require('../models/User');
const { percentComplete, saveGoalWithMilestones } = require('../services/goal.service');
const { computeStreaks, weeklyTargetStreak, sessionsPerWeek, weekDays } = require('../services/stats.service');
const { weekStartKey, keyToDate } = require('../utils/dates');
const { todayOf } = require('../utils/userDate');
const { notFound } = require('../utils/httpError');

const withPercent = (goal) => ({ ...(goal.toObject ? goal.toObject() : goal), percent: percentComplete(goal) });
const AUTO_TYPES = ['workouts', 'weight'];

exports.list = async (req, res) => {
  const goals = await Goal.find({ userId: req.user._id }).sort({ status: 1, createdAt: -1 }).lean();
  res.json({ goals: goals.map(withPercent) });
};

exports.create = async (req, res) => {
  const b = req.valid.body;
  const autoTrack = b.autoTrack ?? AUTO_TYPES.includes(b.type);
  let startValue = b.startValue ?? 0;

  if (b.type === 'weight' && b.startValue === undefined) {
    const latest = await ProgressEntry.findOne({ userId: req.user._id, weightKg: { $ne: null } }).sort({ date: -1 }).select('weightKg');
    if (latest) startValue = b.unit === 'lb' ? Math.round(latest.weightKg * 2.20462 * 10) / 10 : latest.weightKg;
  }
  const goal = new Goal({
    userId: req.user._id, title: b.title, type: b.type, description: b.description, unit: b.unit,
    targetValue: b.targetValue, startValue, currentValue: b.currentValue ?? (b.type === 'weight' ? startValue : 0),
    deadline: b.deadline ? keyToDate(b.deadline) : null, autoTrack
  });
  await saveGoalWithMilestones(goal);
  res.status(201).json({ message: 'Goal created.', goal: withPercent(goal) });
};

exports.update = async (req, res) => {
  const goal = await Goal.findOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!goal) throw notFound('Goal not found.');
  const { deadline, ...rest } = req.valid.body;
  Object.assign(goal, rest);
  if (deadline !== undefined) goal.deadline = deadline ? keyToDate(deadline) : null;
  await saveGoalWithMilestones(goal);
  res.json({ message: 'Goal updated.', goal: withPercent(goal) });
};

exports.remove = async (req, res) => {
  const result = await Goal.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Goal not found.');
  res.json({ message: 'Goal deleted.' });
};

exports.summary = async (req, res) => {
  const user = req.user;
  const today = todayOf(user);
  const weekStart = weekStartKey(today);
  const weeklyTarget = user.goals?.[0]?.weeklyWorkouts || 3;

  const sessions = await WorkoutSession.find({ userId: user._id, status: 'completed' }).select('dateKey durationMinutes').lean();
  const keys = sessions.map((s) => s.dateKey);
  const streak = computeStreaks(keys, today);
  const thisWeek = sessionsPerWeek(keys)[weekStart] || 0;

  res.json({
    weeklyTarget,
    weeklyCompleted: thisWeek,
    weeklyPercent: Math.min(100, Math.round((thisWeek / weeklyTarget) * 100)),
    days: weekDays(sessions, weekStart).map((d) => ({ ...d, isToday: d.date === today })),
    streak: { current: streak.current, longest: streak.longest, trainedToday: streak.trainedToday },
    weeksOnTarget: weeklyTargetStreak(keys, weeklyTarget, today),
    totalWorkouts: sessions.length
  });
};

exports.setWeeklyTarget = async (req, res) => {
  const { weeklyWorkouts } = req.valid.body;
  const user = await User.findById(req.user._id);
  if (user.goals.length) user.goals.forEach((g) => { g.weeklyWorkouts = weeklyWorkouts; });
  else user.goals.push({ type: 'general_fitness', weeklyWorkouts });
  await user.save();
  res.json({ message: 'Weekly target updated.', weeklyTarget: weeklyWorkouts });
};
