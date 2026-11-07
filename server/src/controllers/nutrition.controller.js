const MealLog = require('../models/MealLog');
const { sumMacros } = require('../services/stats.service');
const { addDays, rangeKeys } = require('../utils/dates');
const { todayOf } = require('../utils/userDate');
const { escapeRegex } = require('../utils/regex');
const notify = require('../utils/notify');
const { notFound, badRequest } = require('../utils/httpError');
const { publicUrlFor, deletePublicFile } = require('../utils/upload');

exports.getMeals = async (req, res) => {
  const date = req.valid.query.date || todayOf(req.user);
  const log = await MealLog.findOne({ userId: req.user._id, date }).lean();
  const meals = log?.meals || [];
  res.json({ date, meals, totals: sumMacros(meals) });
};

exports.addMealItem = async (req, res) => {
  const { date, mealType, ...item } = req.valid.body;
  let log = await MealLog.findOne({ userId: req.user._id, date });
  if (!log) log = new MealLog({ userId: req.user._id, date, meals: [] });

  let meal = log.meals.find((m) => m.type === mealType);
  if (!meal) {
    log.meals.push({ type: mealType, items: [] });
    meal = log.meals[log.meals.length - 1];
  }
  meal.items.push(item);
  await log.save();

  if (log.meals.reduce((n, m) => n + m.items.length, 0) === 1) {
    await notify(req.user._id, { title: 'Nutrition logged', message: `You started your food diary for ${date}.`, type: 'nutrition', href: '/app/nutrition' });
  }
  res.status(201).json({ message: 'Food added to your diary.', meals: log.meals, totals: sumMacros(log.meals) });
};

exports.deleteMealItem = async (req, res) => {
  const { date, itemId } = req.valid.params;
  const log = await MealLog.findOne({ userId: req.user._id, date });
  if (!log) throw notFound('Meal log not found.');

  let found = false;
  for (const meal of log.meals) {
    if (meal.items.id(itemId)) {
      meal.items.pull(itemId);
      found = true;
      break;
    }
  }
  if (!found) throw notFound('Food item not found.');
  log.meals = log.meals.filter((m) => m.items.length > 0);   
  await log.save();
  res.json({ message: 'Food removed.', meals: log.meals, totals: sumMacros(log.meals) });
};

exports.uploadMealItemImage = async (req, res) => {
  if (!req.file) throw badRequest('No image was uploaded.');
  const { date, itemId } = req.valid.params;
  const log = await MealLog.findOne({ userId: req.user._id, date });
  if (!log) throw notFound('Meal log not found.');

  let item = null;
  for (const meal of log.meals) {
    item = meal.items.id(itemId);
    if (item) break;
  }
  if (!item) throw notFound('Food item not found.');

  const previous = item.imageUrl;
  item.imageUrl = publicUrlFor('meals', req.file);
  await log.save();
  if (previous) await deletePublicFile(previous);
  res.json({ message: 'Photo added.', meals: log.meals, totals: sumMacros(log.meals) });
};

exports.trends = async (req, res) => {
  const { days } = req.valid.query;
  const today = todayOf(req.user);
  const start = addDays(today, -(days - 1));
  const logs = await MealLog.find({ userId: req.user._id, date: { $gte: start, $lte: today } }).lean();
  const byDate = new Map(logs.map((l) => [l.date, sumMacros(l.meals)]));

  const series = rangeKeys(start, today).map((date) => ({ date, logged: byDate.has(date), ...(byDate.get(date) || { calories: 0, protein: 0, carbs: 0, fat: 0 }) }));
  const logged = series.filter((d) => d.logged);
  const avg = (key) => (logged.length ? Math.round(logged.reduce((s, d) => s + d[key], 0) / logged.length) : 0);
  res.json({ series, averages: { calories: avg('calories'), protein: avg('protein'), carbs: avg('carbs'), fat: avg('fat') }, loggedDays: logged.length, calorieTarget: req.user.preferences?.calorieTarget || 2200 });
};

exports.searchEntries = async (req, res) => {
  const { q } = req.valid.query;
  const from = addDays(todayOf(req.user), -90);
  const logs = await MealLog.find({ userId: req.user._id, date: { $gte: from } }).sort({ date: -1 }).lean();
  const rx = new RegExp(escapeRegex(q), 'i');
  const entries = [];
  for (const log of logs) {
    for (const meal of log.meals) {
      for (const item of meal.items) {
        if (rx.test(item.name)) entries.push({ date: log.date, mealType: meal.type, ...item, totalCalories: Math.round(item.calories * item.servingQuantity) });
      }
    }
  }
  res.json({ entries: entries.slice(0, 100) });
};
