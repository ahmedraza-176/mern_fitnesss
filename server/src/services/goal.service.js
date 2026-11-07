const Goal = require('../models/Goal');
const WorkoutSession = require('../models/WorkoutSession');
const ProgressEntry = require('../models/ProgressEntry');
const User = require('../models/User');
const notify = require('../utils/notify');
const { MILESTONE_STEPS } = require('../config/constants');
const { dayKey } = require('../utils/dates');

const KG_TO_LB = 2.20462;

function percentComplete(goal) {
  const start = Number(goal.startValue) || 0;
  const target = Number(goal.targetValue) || 0;
  const current = Number(goal.currentValue) || 0;
  const span = target - start;
  if (span === 0) return current === target ? 100 : 0;
  return Math.max(0, Math.min(100, Math.round(((current - start) / span) * 100)));
}

function applyMilestones(goal) {
  const percent = percentComplete(goal);
  const reached = new Set((goal.milestones || []).map((m) => m.percent));
  const fresh = MILESTONE_STEPS.filter((step) => percent >= step && !reached.has(step));
  for (const step of fresh) goal.milestones.push({ percent: step, reachedAt: new Date() });
  if (percent >= 100 && goal.status === 'active') goal.status = 'completed';
  return fresh;
}

async function saveGoalWithMilestones(goal) {
  const fresh = applyMilestones(goal);
  await goal.save();
  for (const step of fresh) {
    await notify(goal.userId, {
      title: step === 100 ? 'Goal completed' : `${step}% milestone reached`,
      message: step === 100 ? `You completed your goal "${goal.title}". Celebrate the progress!` : `You are ${step}% of the way to "${goal.title}". Keep going!`,
      type: 'goal',
      href: '/app/goals'
    });
  }
  return goal;
}

async function syncAutoGoals(userId) {
  const goals = await Goal.find({ userId, autoTrack: true, status: 'active' });
  if (!goals.length) return;

  const user = await User.findById(userId).select('preferences.timeZone');
  const tz = user?.preferences?.timeZone || 'UTC';

  for (const goal of goals) {
    if (goal.type === 'workouts') {
      goal.currentValue = await WorkoutSession.countDocuments({ userId, status: 'completed', dateKey: { $gte: dayKey(goal.createdAt, tz) } });
    } else if (goal.type === 'weight') {
      const latest = await ProgressEntry.findOne({ userId, weightKg: { $ne: null } }).sort({ date: -1 }).select('weightKg');
      if (!latest) continue;
      goal.currentValue = goal.unit === 'lb' ? Math.round(latest.weightKg * KG_TO_LB * 10) / 10 : latest.weightKg;
    } else {
      continue;
    }
    await saveGoalWithMilestones(goal);
  }
}

module.exports = { percentComplete, applyMilestones, saveGoalWithMilestones, syncAutoGoals };
