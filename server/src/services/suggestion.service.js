const ALL_MUSCLES = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'];
const EQUIPMENT_PREFERENCE = ['Bodyweight', 'Dumbbell', 'Resistance band', 'Kettlebell', 'Cable', 'Machine', 'Barbell', 'Cardio machine', 'Other'];

const round = (value, decimals = 1) => {
  const factor = 10 ** decimals;
  return Math.round((Number(value) || 0) * factor) / factor;
};

function detectNeglectedMuscles(context) {
  const trained = new Set([...(context.thisWeek?.sessions || []), ...(context.lastWeek?.sessions || [])].flatMap((s) => s.muscles || []));
  if (trained.has('Full body')) return [];
  return ALL_MUSCLES.filter((muscle) => !trained.has(muscle));
}

function remainingBudget(context) {
  const target = context.profile?.calorieTarget || null;
  const today = context.nutrition?.days?.find((d) => d.date === context.today);
  if (!target) return { calorieTarget: null, remainingCalories: null, remainingProtein: null, loggedToday: Boolean(today) };
  const eaten = today || { calories: 0, protein: 0 };
  const proteinTarget = context.weight?.latest?.kg ? Math.round(context.weight.latest.kg * 1.6) : 110;
  return {
    calorieTarget: target,
    proteinTarget,
    remainingCalories: Math.max(0, target - eaten.calories),
    remainingProtein: Math.max(0, proteinTarget - eaten.protein),
    loggedToday: Boolean(today)
  };
}

function pickMealSuggestions(budget, foods, limit = 4) {
  const candidates = (foods || []).filter((f) => f.calories > 0);
  if (!candidates.length) return [];

  let mode = 'balanced';
  if (budget.remainingCalories !== null) {
    if (budget.remainingCalories < 200) mode = 'light';
    else if (budget.remainingProtein >= 25) mode = 'protein';
  }

  const scored = candidates.map((food) => {
    const proteinDensity = food.protein / food.calories;
    let score;
    let reason;
    if (mode === 'light') {
      score = -food.calories;
      reason = `Low in calories (${Math.round(food.calories)} kcal/serving) - a good fit since you're close to today's target.`;
    } else if (mode === 'protein') {
      score = proteinDensity;
      reason = `High in protein for its calories (${round(food.protein, 0)}g protein, ${Math.round(food.calories)} kcal/serving) - helps close today's protein gap.`;
    } else {
      score = proteinDensity - food.calories / 10000;
      reason = `A balanced option (${Math.round(food.calories)} kcal, ${round(food.protein, 0)}g protein/serving) to round out today's meals.`;
    }
    return { food, score, reason };
  });

  scored.sort((a, b) => b.score - a.score);

  const seen = new Set();
  const picks = [];
  for (const { food, reason } of scored) {
    const key = food.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picks.push({
      foodId: food._id, name: food.name, category: food.category, calories: food.calories, protein: food.protein,
      carbs: food.carbs, fat: food.fat, servingSize: food.servingSize, servingUnit: food.servingUnit, reason
    });
    if (picks.length >= limit) break;
  }
  return picks;
}

function pickWorkoutSuggestions(neglectedMuscles, experience, exercises, { perMuscle = 2, maxMuscles = 2 } = {}) {
  const pool = exercises || [];
  const byMuscle = (muscle) => pool.filter((ex) => ex.muscleGroup === muscle);

  const rankExercise = (ex) => {
    let rank = 0;
    if (ex.difficulty === experience) rank += 2;
    rank -= EQUIPMENT_PREFERENCE.indexOf(ex.equipment) >= 0 ? EQUIPMENT_PREFERENCE.indexOf(ex.equipment) * 0.1 : 0;
    return rank;
  };

  const buildGroup = (muscle, reason) => {
    const picks = byMuscle(muscle).slice().sort((a, b) => rankExercise(b) - rankExercise(a)).slice(0, perMuscle);
    if (!picks.length) return null;
    return {
      muscle, reason,
      exercises: picks.map((ex) => ({ exerciseId: ex._id, name: ex.name, muscleGroup: ex.muscleGroup, equipment: ex.equipment, difficulty: ex.difficulty }))
    };
  };

  const groups = [];
  const source = neglectedMuscles.length
    ? neglectedMuscles.map((m) => [m, `You haven't trained ${m.toLowerCase()} in the last two weeks.`])
    : ALL_MUSCLES.slice(0, maxMuscles).map((m) => [m, 'Nice, balanced training - here are a couple of options to mix things up.']);

  for (const [muscle, reason] of source) {
    const group = buildGroup(muscle, reason);
    if (group) groups.push(group);
    if (groups.length >= maxMuscles) break;
  }
  return groups;
}

module.exports = { ALL_MUSCLES, detectNeglectedMuscles, remainingBudget, pickMealSuggestions, pickWorkoutSuggestions };
