const Exercise = require('../models/Exercise');
const C = require('../config/constants');
const { escapeRegex } = require('../utils/regex');
const { notFound } = require('../utils/httpError');

const visibleTo = (userId, scope) => (
  scope === 'mine' ? { ownerId: userId } : scope === 'system' ? { ownerId: null } : { $or: [{ ownerId: null }, { ownerId: userId }] }
);

exports.list = async (req, res) => {
  const { q, muscle, equipment, difficulty, scope } = req.valid.query;
  const filter = { ...visibleTo(req.user._id, scope) };
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (muscle) filter.muscleGroup = muscle;
  if (equipment) filter.equipment = equipment;
  if (difficulty) filter.difficulty = difficulty;

  const exercises = await Exercise.find(filter).sort({ name: 1 }).limit(300).lean();
  res.json({ exercises, filters: { muscles: C.MUSCLE_GROUPS, equipment: C.EQUIPMENT, difficulty: C.EXERCISE_DIFFICULTY } });
};

exports.create = async (req, res) => {
  const exercise = await Exercise.create({ ...req.valid.body, ownerId: req.user._id, isCustom: true });
  res.status(201).json({ message: 'Custom exercise saved.', exercise });
};

exports.update = async (req, res) => {
  const exercise = await Exercise.findOne({ _id: req.valid.params.id, ownerId: req.user._id });
  if (!exercise) throw notFound('Custom exercise not found.');
  Object.assign(exercise, req.valid.body);
  await exercise.save();
  res.json({ message: 'Exercise updated.', exercise });
};

exports.remove = async (req, res) => {
  const result = await Exercise.deleteOne({ _id: req.valid.params.id, ownerId: req.user._id });
  if (!result.deletedCount) throw notFound('Custom exercise not found.');
  res.json({ message: 'Exercise deleted.' });
};
