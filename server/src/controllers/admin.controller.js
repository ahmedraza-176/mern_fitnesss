const User = require('../models/User');
const WorkoutRoutine = require('../models/WorkoutRoutine');
const WorkoutSession = require('../models/WorkoutSession');
const MealLog = require('../models/MealLog');
const ProgressEntry = require('../models/ProgressEntry');
const Goal = require('../models/Goal');
const Food = require('../models/Food');
const Exercise = require('../models/Exercise');
const SupportTicket = require('../models/SupportTicket');
const { escapeRegex } = require('../utils/regex');
const { badRequest, notFound } = require('../utils/httpError');

exports.overview = async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 29);
  const [users, verifiedUsers, activeUsers, routines, sessions, meals, progress, goals, foods, exercises, tickets, openTickets, recentUsers, signups] = await Promise.all([
    User.countDocuments(), User.countDocuments({ isEmailVerified: true }), User.countDocuments({ isActive: { $ne: false } }),
    WorkoutRoutine.countDocuments(), WorkoutSession.countDocuments(), MealLog.countDocuments(), ProgressEntry.countDocuments(),
    Goal.countDocuments(), Food.countDocuments(), Exercise.countDocuments(),
    SupportTicket.countDocuments(), SupportTicket.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
    User.find().sort({ createdAt: -1 }).limit(6).select('name username email role isEmailVerified isActive createdAt'),
    User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])
  ]);
  res.json({ stats: { users, verifiedUsers, activeUsers, routines, sessions, meals, progress, goals, foods, exercises, tickets, openTickets }, recentUsers, signups });
};

exports.listUsers = async (req, res) => {
  const { page, limit, search } = req.valid.query;
  const rx = search ? new RegExp(escapeRegex(search), 'i') : null;
  const filter = rx ? { $or: [{ name: rx }, { username: rx }, { email: rx }] } : {};
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('name username email role isEmailVerified isActive onboardingCompleted createdAt'),
    User.countDocuments(filter)
  ]);
  res.json({ items, page, pages: Math.max(1, Math.ceil(total / limit)), total });
};

exports.updateUser = async (req, res) => {
  const { role, isActive } = req.valid.body;
  const user = await User.findById(req.valid.params.id);
  if (!user) throw notFound('User not found.');
  if (user._id.equals(req.user._id) && (role === 'user' || isActive === false)) {
    throw badRequest('You cannot remove your own administrator access or suspend your own account.');
  }
  if (role !== undefined) {
    if (user.role === 'admin' && role === 'user' && (await User.countDocuments({ role: 'admin', isActive: { $ne: false } })) <= 1) {
      throw badRequest('At least one active administrator must remain.');
    }
    user.role = role;
  }
  if (isActive !== undefined) user.isActive = isActive;
  await user.save();
  res.json({ message: 'User updated.', user: { id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive, isEmailVerified: user.isEmailVerified } });
};

exports.listTickets = async (req, res) => {
  const status = req.valid.query.status;
  const filter = ['open', 'in_progress', 'resolved'].includes(status) ? { status } : {};
  res.json({ items: await SupportTicket.find(filter).sort({ createdAt: -1 }).limit(100) });
};

exports.updateTicket = async (req, res) => {
  const ticket = await SupportTicket.findByIdAndUpdate(req.valid.params.id, { status: req.valid.body.status }, { returnDocument: 'after', runValidators: true });
  if (!ticket) throw notFound('Support ticket not found.');
  res.json({ message: 'Support ticket updated.', ticket });
};

exports.listFoods = async (req, res) => {
  const { search } = req.valid.query;
  const filter = { ownerId: null, ...(search ? { name: new RegExp(escapeRegex(search), 'i') } : {}) };
  res.json({ items: await Food.find(filter).sort({ name: 1 }).limit(200) });
};

exports.createFood = async (req, res) => {
  const food = await Food.create({ ...req.valid.body, ownerId: null, isCustom: false });
  res.status(201).json({ message: 'Food added to the catalogue.', food });
};

exports.deleteFood = async (req, res) => {
  const food = await Food.findOneAndDelete({ _id: req.valid.params.id, ownerId: null });
  if (!food) throw notFound('Food not found.');
  res.json({ message: 'Food removed from the catalogue.' });
};
