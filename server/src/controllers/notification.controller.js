const Notification = require('../models/Notification');
const WorkoutSession = require('../models/WorkoutSession');
const ScheduledWorkout = require('../models/ScheduledWorkout');
const MealLog = require('../models/MealLog');
const notify = require('../utils/notify');
const { weekdayName } = require('../utils/dates');
const { timeZoneOf, todayOf } = require('../utils/userDate');
const { notFound } = require('../utils/httpError');

exports.list = async (req, res) => {
  const { page, limit } = req.valid.query;
  const filter = { userId: req.user._id };
  const [items, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ ...filter, readAt: null })
  ]);
  res.json({ items, total, unread, page, pages: Math.max(1, Math.ceil(total / limit)) });
};

exports.markRead = async (req, res) => {
  const item = await Notification.findOneAndUpdate({ _id: req.valid.params.id, userId: req.user._id }, { readAt: new Date() }, { returnDocument: 'after' });
  if (!item) throw notFound('Notification not found.');
  res.json({ message: 'Notification marked as read.', item });
};

exports.markAllRead = async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, readAt: null }, { readAt: new Date() });
  res.json({ message: 'All notifications marked as read.' });
};

exports.remove = async (req, res) => {
  const result = await Notification.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Notification not found.');
  res.json({ message: 'Notification deleted.' });
};

function nowInZone(timeZone) {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(11, 16);
  }
}

exports.checkReminders = async (req, res) => {
  const user = req.user;
  const prefs = user.preferences || {};
  if (!prefs.remindersEnabled) return res.json({ created: [] });

  const now = nowInZone(timeZoneOf(user));
  const today = todayOf(user);
  const recently = new Date(Date.now() - 18 * 60 * 60 * 1000);
  const alreadySent = (title) => Notification.exists({ userId: user._id, type: 'reminder', title, createdAt: { $gte: recently } });
  const created = [];

  if (now >= (prefs.reminderTime || '18:00') && !(await alreadySent('Time to train'))) {
    const [planned, done] = await Promise.all([
      ScheduledWorkout.findOne({ userId: user._id, dateKey: today, type: 'workout', status: 'planned' }).lean(),
      WorkoutSession.exists({ userId: user._id, dateKey: today, status: 'completed' })
    ]);
    const isTrainingDay = planned || (user.fitnessProfile?.availableDays || []).includes(weekdayName(today));
    const rest = await ScheduledWorkout.exists({ userId: user._id, dateKey: today, type: 'rest' });
    if (isTrainingDay && !done && !rest) {
      await notify(user._id, { title: 'Time to train', message: planned?.title ? `"${planned.title}" is planned for today. Ready when you are.` : 'Today is one of your training days. Even a short session counts.', type: 'reminder', href: '/app/calendar' });
      created.push('workout');
    }
  }

  if (now >= '19:00' && !(await alreadySent('Log your meals'))) {
    const logged = await MealLog.exists({ userId: user._id, date: today });
    if (!logged) {
      await notify(user._id, { title: 'Log your meals', message: 'You have not logged any food today. A quick entry keeps your nutrition insights accurate.', type: 'reminder', href: '/app/nutrition' });
      created.push('meal');
    }
  }
  res.json({ created });
};
