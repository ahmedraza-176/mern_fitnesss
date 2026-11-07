
const { chat, isProviderConfigured } = require('./ai.service');
const { planSchema } = require('../validators/misc.validators');
const C = require('../config/constants');

function buildLocalPlan(user) {
  const profile = user.fitnessProfile || {};
  const experience = C.EXERCISE_DIFFICULTY.includes(profile.experience) ? profile.experience : 'beginner';
  const prefs = profile.preferredWorkouts || [];
  const isCardio = ['cardio', 'walking', 'cycling', 'running'].some((p) => prefs.includes(p)) && !prefs.includes('strength');
  const set = (reps, rest = 60) => ({ reps, weightKg: 0, restSeconds: rest });

  return {
    name: `${experience[0].toUpperCase()}${experience.slice(1)} ${isCardio ? 'Cardio & Mobility' : 'Full Body'} Plan`,
    category: isCardio ? 'cardio' : 'strength',
    description: `A starter plan drafted from your ${experience} experience level. Adjust it to your equipment, schedule and comfort.`,
    scheduledDays: (profile.availableDays || ['Monday', 'Wednesday', 'Friday']).slice(0, 3),
    tags: ['AI plan', experience],
    exercises: isCardio ? [
      { name: 'Brisk walking', muscleGroup: 'Cardio', sets: [set(1)], notes: 'Start at a conversational pace and use minutes as your target.' },
      { name: 'Bodyweight squat', muscleGroup: 'Legs', sets: [set(10), set(10)] },
      { name: 'Push-up', muscleGroup: 'Chest', sets: [set(8), set(8)], notes: 'Use an incline (hands on a bench) if needed.' },
      { name: 'Cat-cow stretch', muscleGroup: 'Mobility', sets: [set(10, 30)] }
    ] : [
      { name: 'Bodyweight squat', muscleGroup: 'Legs', sets: [set(8, 75), set(8, 75), set(8, 75)] },
      { name: 'Push-up', muscleGroup: 'Chest', sets: [set(8, 75), set(8, 75)], notes: 'Use an incline (hands on a bench) if needed.' },
      { name: 'Dumbbell row', muscleGroup: 'Back', sets: [set(10, 75), set(10, 75)] },
      { name: 'Glute bridge', muscleGroup: 'Legs', sets: [set(12), set(12)] },
      { name: 'Dead bug', muscleGroup: 'Core', sets: [set(8, 45), set(8, 45)] }
    ]
  };
}

async function generatePlan(user) {
  const local = buildLocalPlan(user);
  if (!isProviderConfigured()) return { plan: local, mode: 'built-in' };

  const profile = user.fitnessProfile || {};
  const system = 'Return ONLY a JSON object with keys name, category, description, scheduledDays, tags, exercises. '
    + 'Each exercise has name, muscleGroup, notes and sets (array of {reps, weightKg, restSeconds}). '
    + `category must be one of ${C.WORKOUT_CATEGORIES.join('/')}; muscleGroup one of ${C.MUSCLE_GROUPS.join('/')}. `
    + 'Use 3 to 6 exercises with 1 to 4 sets each. Keep it safe, progressive and suitable for the stated experience level. No medical claims.';
  const prompt = `Create a starter routine. Experience: ${profile.experience}. Preferred workouts: ${(profile.preferredWorkouts || []).join(', ') || 'general fitness'}. `
    + `Available days: ${(profile.availableDays || []).join(', ')}. Session length: ${profile.sessionMinutes || 30} minutes.`;
  try {
    const raw = await chat(system, [{ role: 'user', content: prompt }], { json: true, maxTokens: 900 });
    const parsed = planSchema.safeParse(JSON.parse(String(raw).replace(/^```json|```$/g, '').trim()));
    if (parsed.success) return { plan: { ...local, ...parsed.data }, mode: 'provider' };
  } catch (error) {
    console.error('AI plan error:', error.message);
  }
  return { plan: local, mode: 'built-in' };
}

function sanitizePlan(plan) {
  const clamp = (n, min, max, fallback) => (Number.isFinite(Number(n)) ? Math.max(min, Math.min(max, Number(n))) : fallback);
  return {
    name: plan.name.trim().slice(0, 100),
    description: String(plan.description || '').slice(0, 500),
    category: C.WORKOUT_CATEGORIES.includes(plan.category) ? plan.category : 'strength',
    scheduledDays: (plan.scheduledDays || []).filter((d) => C.WEEKDAYS.includes(d)).slice(0, 7),
    tags: [...new Set(['AI plan', ...(plan.tags || []).map((t) => String(t).slice(0, 30))])].slice(0, 6),
    exercises: plan.exercises.map((ex) => ({
      name: ex.name.trim().slice(0, 100),
      muscleGroup: C.MUSCLE_GROUPS.includes(ex.muscleGroup) ? ex.muscleGroup : 'Full body',
      notes: String(ex.notes || '').slice(0, 300),
      sets: ex.sets.slice(0, 8).map((s) => ({ reps: clamp(s.reps, 1, 1000, 10), weightKg: clamp(s.weightKg, 0, 2000, 0), restSeconds: clamp(s.restSeconds, 0, 3600, 60) }))
    }))
  };
}

module.exports = { buildLocalPlan, generatePlan, sanitizePlan };
