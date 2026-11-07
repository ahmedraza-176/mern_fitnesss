const AiConversation = require('../models/AiConversation');
const WorkoutSession = require('../models/WorkoutSession');
const WorkoutRoutine = require('../models/WorkoutRoutine');
const MealLog = require('../models/MealLog');
const ProgressEntry = require('../models/ProgressEntry');
const Goal = require('../models/Goal');
const PersonalRecord = require('../models/PersonalRecord');
const Food = require('../models/Food');
const Exercise = require('../models/Exercise');
const ai = require('../services/ai.service');
const { generatePlan, sanitizePlan } = require('../services/plan.service');
const { detectNeglectedMuscles, remainingBudget, pickMealSuggestions, pickWorkoutSuggestions } = require('../services/suggestion.service');
const { addDays } = require('../utils/dates');
const { todayOf } = require('../utils/userDate');
const { notFound } = require('../utils/httpError');


async function gatherUserData(user) {
  const userId = user._id;
  const today = todayOf(user);
  const [sessions, mealLogs, progress, goals, records, allSessionDays] = await Promise.all([
    WorkoutSession.find({ userId, status: 'completed', dateKey: { $gte: addDays(today, -13) } })
      .select('dateKey name durationMinutes volumeKg exercises.muscleGroup newRecords').lean(),
    MealLog.find({ userId, date: { $gte: addDays(today, -6) } }).lean(),
    ProgressEntry.find({ userId }).sort({ date: -1 }).limit(5).lean(),
    Goal.find({ userId, status: 'active' }).limit(5).lean(),
    PersonalRecord.find({ userId }).sort({ achievedAt: -1 }).limit(5).lean(),
    WorkoutSession.distinct('dateKey', { userId, status: 'completed' })
  ]);
  return ai.buildContext({ user, today, sessions, mealLogs, progress, goals, records, allSessionDays });
}

exports.status = (req, res) => res.json(ai.providerInfo());

exports.chat = async (req, res) => {
  const { message, conversationId } = req.valid.body;

  let conversation = null;
  if (conversationId) {
    conversation = await AiConversation.findOne({ _id: conversationId, userId: req.user._id });
    if (!conversation) throw notFound('Conversation not found.');
  } else {
    conversation = new AiConversation({ userId: req.user._id, title: message.slice(0, 60), messages: [] });
  }

  const context = await gatherUserData(req.user);
  const { reply, mode, fallback } = await ai.generateReply(context, conversation.messages, message);

  conversation.messages.push({ role: 'user', content: message }, { role: 'assistant', content: reply });
  if (conversation.messages.length > 60) conversation.messages = conversation.messages.slice(-60);
  await conversation.save();

  res.json({ reply, mode, fallback, conversationId: conversation._id, sources: ai.describeSources(context) });
};

exports.listConversations = async (req, res) => {
  const conversations = await AiConversation.find({ userId: req.user._id }).sort({ updatedAt: -1 }).limit(30).select('title updatedAt').lean();
  res.json({ conversations });
};

exports.getConversation = async (req, res) => {
  const conversation = await AiConversation.findOne({ _id: req.valid.params.id, userId: req.user._id }).lean();
  if (!conversation) throw notFound('Conversation not found.');
  res.json({ conversation });
};

exports.deleteConversation = async (req, res) => {
  const result = await AiConversation.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!result.deletedCount) throw notFound('Conversation not found.');
  res.json({ message: 'Conversation deleted.' });
};

exports.suggestions = async (req, res) => {
  const context = await gatherUserData(req.user);
  res.json(await buildSuggestionsPayload(req.user, context));
};

async function buildSuggestionsPayload(user, context) {
  const userId = user._id;
  const [foods, exercises] = await Promise.all([
    Food.find({ $or: [{ ownerId: null }, { ownerId: userId }] }).limit(300).lean(),
    Exercise.find({ $or: [{ ownerId: null }, { ownerId: userId }] }).limit(400).lean()
  ]);

  const budget = remainingBudget(context);
  const neglected = detectNeglectedMuscles(context);

  return {
    meals: pickMealSuggestions(budget, foods, 4),
    workouts: pickWorkoutSuggestions(neglected, user.fitnessProfile?.experience, exercises, { perMuscle: 2, maxMuscles: 2 }),
    basis: {
      calorieTarget: budget.calorieTarget, remainingCalories: budget.remainingCalories, remainingProtein: budget.remainingProtein,
      loggedToday: budget.loggedToday, neglectedMuscles: neglected
    }
  };
}

exports.plan = async (req, res) => {
  const { plan, mode } = await generatePlan(req.user);
  res.json({ plan, mode, requiresConfirmation: true, note: 'Review this draft. It is not saved until you confirm.' });
};

exports.savePlan = async (req, res) => {
  const routine = await WorkoutRoutine.create({ ...sanitizePlan(req.valid.body.plan), userId: req.user._id });
  res.status(201).json({ message: 'Plan saved as a workout template.', routine });
};
