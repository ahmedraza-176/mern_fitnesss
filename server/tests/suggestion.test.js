process.env.JWT_SECRET = 'test-secret';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../src/services/suggestion.service');

function food(name, calories, protein, carbs = 10, fat = 2, category = 'Protein') {
  return { _id: name, name, category, calories, protein, carbs, fat, servingSize: 100, servingUnit: 'g' };
}
function exercise(name, muscleGroup, equipment = 'Bodyweight', difficulty = 'beginner') {
  return { _id: name, name, muscleGroup, equipment, difficulty };
}

test('detectNeglectedMuscles: empty when "Full body" was trained, else lists the untouched groups', () => {
  const trained = (muscles) => ({ thisWeek: { sessions: [{ muscles }] }, lastWeek: { sessions: [] } });
  assert.deepEqual(S.detectNeglectedMuscles(trained(['Full body'])), []);
  const neglected = S.detectNeglectedMuscles(trained(['Chest', 'Arms']));
  assert.ok(neglected.includes('Back') && neglected.includes('Legs'));
  assert.ok(!neglected.includes('Chest') && !neglected.includes('Arms'));
  assert.deepEqual(S.detectNeglectedMuscles({ thisWeek: { sessions: [] }, lastWeek: { sessions: [] } }), S.ALL_MUSCLES);
});

test('remainingBudget: null when no calorie target; computes remaining calories/protein otherwise', () => {
  assert.equal(S.remainingBudget({ profile: {}, nutrition: { days: [] }, today: '2026-10-29', weight: {} }).calorieTarget, null);
  const ctx = { profile: { calorieTarget: 2200 }, today: '2026-10-29', nutrition: { days: [{ date: '2026-10-29', calories: 1800, protein: 60 }] }, weight: { latest: { kg: 70 } } };
  const budget = S.remainingBudget(ctx);
  assert.equal(budget.remainingCalories, 400);
  assert.equal(budget.proteinTarget, 112);
  assert.equal(budget.remainingProtein, 52);
  assert.equal(budget.loggedToday, true);
 
  const noLog = S.remainingBudget({ ...ctx, nutrition: { days: [] } });
  assert.equal(noLog.remainingCalories, 2200);
  assert.equal(noLog.loggedToday, false);
});

test('pickMealSuggestions: low-calorie mode when little budget remains', () => {
  const foods = [food('Rich shake', 600, 30), food('Apple', 95, 0.5), food('Cucumber', 15, 0.7)];
  const picks = S.pickMealSuggestions({ remainingCalories: 150, remainingProtein: 10 }, foods, 2);
  assert.equal(picks[0].name, 'Cucumber');
  assert.match(picks[0].reason, /Low in calories/);
});

test('pickMealSuggestions: protein mode when protein gap is large and calories allow', () => {
  const foods = [food('Chicken breast', 165, 31), food('White rice', 130, 2.7, 28, 0.3), food('Butter', 100, 0.1, 0, 11)];
  const picks = S.pickMealSuggestions({ remainingCalories: 800, remainingProtein: 40 }, foods, 3);
  assert.equal(picks[0].name, 'Chicken breast');
  assert.match(picks[0].reason, /protein/i);
});

test('pickMealSuggestions: skips zero-calorie entries, dedupes by name, respects limit', () => {
  const foods = [food('Water', 0, 0), food('Egg', 78, 6.3), food('Egg', 78, 6.3), food('Toast', 80, 4)];
  const picks = S.pickMealSuggestions({ remainingCalories: 1000, remainingProtein: 5 }, foods, 5);
  assert.equal(picks.filter((p) => p.name === 'Egg').length, 1);
  assert.ok(!picks.some((p) => p.name === 'Water'));
});

test('pickMealSuggestions: empty foods -> empty suggestions, never throws', () => {
  assert.deepEqual(S.pickMealSuggestions({ remainingCalories: 500, remainingProtein: 20 }, []), []);
  assert.deepEqual(S.pickMealSuggestions({ remainingCalories: null, remainingProtein: null }, [food('X', 100, 5)]).length, 1);
});

test('pickWorkoutSuggestions: targets neglected muscles, prefers matching difficulty and accessible equipment', () => {
  const exercises = [
    exercise('Barbell row', 'Back', 'Barbell', 'advanced'),
    exercise('Dumbbell row', 'Back', 'Dumbbell', 'beginner'),
    exercise('Pull-up', 'Back', 'Bodyweight', 'advanced'),
    exercise('Bodyweight squat', 'Legs', 'Bodyweight', 'beginner')
  ];
  const groups = S.pickWorkoutSuggestions(['Back'], 'beginner', exercises, { perMuscle: 2, maxMuscles: 2 });
  assert.equal(groups.length, 1);
  assert.equal(groups[0].muscle, 'Back');
  assert.equal(groups[0].exercises[0].name, 'Dumbbell row');
  assert.match(groups[0].reason, /back/i);
});

test('pickWorkoutSuggestions: falls back to general variety when nothing is neglected', () => {
  const exercises = [exercise('Push-up', 'Chest'), exercise('Bodyweight squat', 'Legs')];
  const groups = S.pickWorkoutSuggestions([], 'beginner', exercises, { perMuscle: 1, maxMuscles: 2 });
  assert.ok(groups.length > 0);
  assert.match(groups[0].reason, /balanced|mix/i);
});

test('pickWorkoutSuggestions: a muscle with no matching exercises in the library is skipped, not crashed', () => {
  const groups = S.pickWorkoutSuggestions(['Core'], 'beginner', [exercise('Push-up', 'Chest')], { maxMuscles: 2 });
  assert.deepEqual(groups, []);
});
