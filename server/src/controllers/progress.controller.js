const ProgressEntry = require('../models/ProgressEntry');
const { syncAutoGoals } = require('../services/goal.service');
const { keyToDate } = require('../utils/dates');
const { todayOf } = require('../utils/userDate');
const { notFound } = require('../utils/httpError');

exports.list = async (req, res) => {
  const entries = await ProgressEntry.find({ userId: req.user._id }).sort({ date: -1 }).limit(req.valid.query.limit).lean();
  res.json({ entries });
};

exports.create = async (req, res) => {
  const { date, ...fields } = req.valid.body;
  const entry = await ProgressEntry.create({ ...fields, userId: req.user._id, date: keyToDate(date || todayOf(req.user)) });
  await syncAutoGoals(req.user._id);      
  res.status(201).json({ message: 'Progress entry saved.', entry });
};

exports.remove = async (req, res) => {
  const result = await ProgressEntry.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Progress entry not found.');
  await syncAutoGoals(req.user._id);
  res.json({ message: 'Progress entry deleted.' });
};
