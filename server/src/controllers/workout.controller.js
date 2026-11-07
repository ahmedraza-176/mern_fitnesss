const mongoose = require('mongoose');
const WorkoutRoutine = require('../models/WorkoutRoutine');
const WorkoutSession = require('../models/WorkoutSession');
const ScheduledWorkout = require('../models/ScheduledWorkout');
const PersonalRecord = require('../models/PersonalRecord');
const { sessionVolume, countCompletedSets, weeklyBuckets, muscleDistribution, estimate1RM, round } = require('../services/stats.service');
const { applyPersonalRecords } = require('../services/record.service');
const { syncAutoGoals } = require('../services/goal.service');
const { addDays, weekStartKey, dayKey } = require('../utils/dates');
const { timeZoneOf, todayOf } = require('../utils/userDate');
const { escapeRegex } = require('../utils/regex');
const notify = require('../utils/notify');
const { notFound } = require('../utils/httpError');

exports.listRoutines = async (req, res) => {
  const routines = await WorkoutRoutine.find({ userId: req.user._id }).sort({ updatedAt: -1 }).lean();
  res.json({ routines });
};

exports.getRoutine = async (req, res) => {
  const routine = await WorkoutRoutine.findOne({ _id: req.valid.params.id, userId: req.user._id }).lean();
  if (!routine) throw notFound('Template not found.');
  res.json({ routine });
};

exports.createRoutine = async (req, res) => {
  const routine = await WorkoutRoutine.create({ ...req.valid.body, userId: req.user._id });
  res.status(201).json({ message: 'Template created.', routine });
};

exports.updateRoutine = async (req, res) => {
  const routine = await WorkoutRoutine.findOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!routine) throw notFound('Template not found.');
  Object.assign(routine, req.valid.body);       
  await routine.save();
  res.json({ message: 'Template updated.', routine });
};

exports.deleteRoutine = async (req, res) => {
  const result = await WorkoutRoutine.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Template not found.');
  await ScheduledWorkout.deleteMany({ userId: req.user._id, routineId: req.valid.params.id, status: 'planned' });
  res.json({ message: 'Template deleted.' });
};

exports.listSessions = async (req, res) => {
  const { search, category, from, to, page, limit } = req.valid.query;
  const filter = { userId: req.user._id, status: 'completed' };
  if (category) filter.category = category;
  if (from || to) filter.dateKey = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ name: rx }, { 'exercises.name': rx }];  
  }
  const [sessions, total] = await Promise.all([
    WorkoutSession.find(filter).sort({ dateKey: -1, startedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    WorkoutSession.countDocuments(filter)
  ]);
  res.json({ sessions, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
};

exports.getSession = async (req, res) => {
  const session = await WorkoutSession.findOne({ _id: req.valid.params.id, userId: req.user._id }).lean();
  if (!session) throw notFound('Workout not found.');
  res.json({ session });
};

exports.createSession = async (req, res) => {
  const b = req.valid.body;
  const user = req.user;
  const tz = timeZoneOf(user);
  const startedAt = b.startedAt ? new Date(b.startedAt) : new Date();
  const dateKeyValue = b.date || dayKey(startedAt, tz);

  const exercises = b.exercises.map((ex) => ({ ...ex, sets: ex.sets.map((s) => ({ ...s })) }));
  const sessionId = new mongoose.Types.ObjectId();
  const newRecords = await applyPersonalRecords(user._id, sessionId, exercises);

  const session = await WorkoutSession.create({
    _id: sessionId,
    userId: user._id,
    routineId: b.routineId || null,
    name: b.name,
    category: b.category,
    dateKey: dateKeyValue,
    startedAt,
    completedAt: new Date(),
    durationMinutes: Math.round(b.durationMinutes),
    exercises,
    notes: b.notes,
    status: 'completed',
    volumeKg: sessionVolume(exercises),
    totalSets: countCompletedSets(exercises),
    newRecords
  });

  const planned = b.scheduledId
    ? { _id: b.scheduledId }
    : { dateKey: dateKeyValue, type: 'workout', status: 'planned', ...(b.routineId ? { routineId: b.routineId } : {}) };
  await ScheduledWorkout.findOneAndUpdate({ userId: user._id, ...planned }, { status: 'completed', sessionId: session._id });

  await syncAutoGoals(user._id);
  await notify(user._id, { title: 'Workout completed', message: `${session.name} was saved to your history.`, type: 'workout', href: '/app/workouts' });
  if (newRecords.length) {
    await notify(user._id, { title: 'New personal record!', message: `You set ${newRecords.length} new record${newRecords.length === 1 ? '' : 's'} in ${session.name}.`, type: 'workout', href: '/app/workouts' });
  }
  res.status(201).json({ message: 'Workout saved.', session, newRecords });
};

exports.deleteSession = async (req, res) => {
  const result = await WorkoutSession.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Workout not found.');
  await ScheduledWorkout.updateMany({ userId: req.user._id, sessionId: req.valid.params.id }, { status: 'planned', sessionId: null });
  await syncAutoGoals(req.user._id);
  res.json({ message: 'Workout deleted.' });
};

exports.listRecords = async (req, res) => {
  const records = await PersonalRecord.find({ userId: req.user._id }).sort({ achievedAt: -1 }).limit(100).lean();
  res.json({ records });
};

exports.analytics = async (req, res) => {
  const { weeks, exercise } = req.valid.query;
  const today = todayOf(req.user);
  const start = addDays(weekStartKey(today), -7 * (weeks - 1));

  const sessions = await WorkoutSession.find({ userId: req.user._id, status: 'completed', dateKey: { $gte: start } })
    .sort({ dateKey: 1 }).select('dateKey name durationMinutes volumeKg exercises').lean();

  const counts = {};
  for (const s of sessions) for (const ex of s.exercises) counts[ex.name] = (counts[ex.name] || 0) + 1;
  const exerciseNames = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name]) => name);
  const selected = exercise || exerciseNames[0] || null;

  const progression = [];
  if (selected) {
    for (const s of sessions) {
      const ex = s.exercises.find((e) => e.name.toLowerCase() === selected.toLowerCase());
      if (!ex) continue;
      const done = ex.sets.filter((set) => set.completed !== false);
      if (!done.length) continue;
      progression.push({
        date: s.dateKey,
        topWeight: Math.max(...done.map((set) => set.weightKg || 0)),
        est1RM: Math.max(...done.map((set) => estimate1RM(set.weightKg, set.reps))),
        topReps: Math.max(...done.map((set) => set.reps || 0)),
        volume: round(done.reduce((sum, set) => sum + (set.reps || 0) * (set.weightKg || 0), 0), 0)
      });
    }
  }

  res.json({
    weekly: weeklyBuckets(sessions, weeks, today),
    muscles: muscleDistribution(sessions),
    totals: { workouts: sessions.length, minutes: sessions.reduce((n, s) => n + (s.durationMinutes || 0), 0), volumeKg: round(sessions.reduce((n, s) => n + (s.volumeKg || 0), 0), 0) },
    exerciseNames,
    selectedExercise: selected,
    progression
  });
};
