const Food = require('../models/Food');
const { escapeRegex } = require('../utils/regex');
const { notFound } = require('../utils/httpError');

const visibleTo = (userId, scope) => (
  scope === 'mine' ? { ownerId: userId } : scope === 'system' ? { ownerId: null } : { $or: [{ ownerId: null }, { ownerId: userId }] }
);

exports.list = async (req, res) => {
  const { q, category, scope } = req.valid.query;
  const filter = { ...visibleTo(req.user._id, scope) };
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;

  const [foods, categories] = await Promise.all([
    Food.find(filter).sort({ name: 1 }).limit(120).lean(),
    Food.distinct('category', visibleTo(req.user._id, 'all'))
  ]);
  res.json({ foods, categories: categories.sort() });
};

exports.create = async (req, res) => {
  const food = await Food.create({ ...req.valid.body, ownerId: req.user._id, isCustom: true });
  res.status(201).json({ message: 'Custom food saved.', food });
};

exports.update = async (req, res) => {
  const food = await Food.findOne({ _id: req.valid.params.id, ownerId: req.user._id });
  if (!food) throw notFound('Custom food not found.');
  Object.assign(food, req.valid.body);
  await food.save();
  res.json({ message: 'Food updated.', food });
};

exports.remove = async (req, res) => {
  const result = await Food.deleteOne({ _id: req.valid.params.id, ownerId: req.user._id });
  if (!result.deletedCount) throw notFound('Custom food not found.');
  res.json({ message: 'Food deleted.' });
};
