const ScheduledWorkout = require('../models/ScheduledWorkout');
const WorkoutSession = require('../models/WorkoutSession');
const WorkoutRoutine = require('../models/WorkoutRoutine');
const { daysBetween } = require('../utils/dates');
const { badRequest, notFound } = require('../utils/httpError');

exports.list = async (req, res) => {
  const { from, to } = req.valid.query;
  if (daysBetween(from, to) < 0 || daysBetween(from, to) > 62) throw badRequest('Choose a date range of at most 62 days.');
  const userId = req.user._id;

  const [entries, sessions, routines] = await Promise.all([
    ScheduledWorkout.find({ userId, dateKey: { $gte: from, $lte: to } }).sort({ dateKey: 1 }).lean(),
    WorkoutSession.find({ userId, status: 'completed', dateKey: { $gte: from, $lte: to } })
      .select('name dateKey routineId durationMinutes volumeKg category newRecords').lean(),
    WorkoutRoutine.find({ userId }).select('name category scheduledDays exercises.name').lean()
  ]);
  res.json({ entries, sessions, routines });
};

exports.create = async (req, res) => {
  const { date, type, routineId, title, notes } = req.valid.body;
  const userId = req.user._id;

  let entryTitle = title;
  if (type === 'workout') {
    if (!routineId && !title) throw badRequest('Choose a workout template or enter a title.');
    if (routineId) {
      const routine = await WorkoutRoutine.findOne({ _id: routineId, userId }).select('name');
      if (!routine) throw notFound('Template not found.');
      entryTitle = title || routine.name;
    }
  } else {
    entryTitle = title || 'Rest day';
    await ScheduledWorkout.deleteMany({ userId, dateKey: date, type: 'rest' }); 
  }
  const entry = await ScheduledWorkout.create({ userId, dateKey: date, type, routineId: type === 'workout' ? routineId || null : null, title: entryTitle, notes });
  res.status(201).json({ message: type === 'rest' ? 'Rest day added.' : 'Workout scheduled.', entry });
};

exports.update = async (req, res) => {
  const { date, ...rest } = req.valid.body;
  const entry = await ScheduledWorkout.findOneAndUpdate(
    { _id: req.valid.params.id, userId: req.user._id },
    { ...rest, ...(date ? { dateKey: date } : {}) },
    { returnDocument: 'after' }
  );
  if (!entry) throw notFound('Calendar entry not found.');
  res.json({ message: 'Calendar updated.', entry });
};

exports.remove = async (req, res) => {
  const result = await ScheduledWorkout.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Calendar entry not found.');
  res.json({ message: 'Removed from your calendar.' });
};
