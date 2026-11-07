const { z, text, objectId } = require('./common');
const C = require('../config/constants');

exports.exercise = z.object({
  name: text(2, 100),
  muscleGroup: z.enum(C.MUSCLE_GROUPS).default('Full body'),
  secondaryMuscles: z.array(z.enum(C.MUSCLE_GROUPS)).max(4).default([]),
  equipment: z.enum(C.EQUIPMENT).default('Bodyweight'),
  difficulty: z.enum(C.EXERCISE_DIFFICULTY).default('beginner'),
  instructions: z.array(text(1, 300)).max(12).default([])
});
exports.exerciseUpdate = exports.exercise.partial();

exports.exerciseQuery = z.object({
  q: z.string().trim().max(80).optional(),
  muscle: z.enum(C.MUSCLE_GROUPS).optional(),
  equipment: z.enum(C.EQUIPMENT).optional(),
  difficulty: z.enum(C.EXERCISE_DIFFICULTY).optional(),
  scope: z.enum(['all', 'mine', 'system']).default('all')
});

const macro = z.number().min(0).max(5000);
exports.food = z.object({
  name: text(2, 120),
  brand: z.string().trim().max(100).default(''),
  category: z.string().trim().max(40).default('Other'),
  servingSize: z.number().min(0.1, 'Serving size must be greater than zero.').max(100000),
  servingUnit: text(1, 30).default('g'),
  calories: z.number().min(0).max(10000),
  protein: macro.default(0),
  carbs: macro.default(0),
  fat: macro.default(0)
});
exports.foodUpdate = exports.food.partial();

exports.foodQuery = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(40).optional(),
  scope: z.enum(['all', 'mine', 'system']).default('all')
});

exports.idParam = z.object({ id: objectId });
