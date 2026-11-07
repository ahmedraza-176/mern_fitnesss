const { z, objectId, dayKey, text } = require('./common');
const C = require('../config/constants');

const nonNegative = z.number().min(0).max(10000);

exports.addMealItem = z.object({
  date: dayKey,
  mealType: z.enum(C.MEAL_TYPES),
  name: text(1, 120),
  foodId: objectId.nullable().optional(),
  servingQuantity: z.number().min(0.1, 'Serving quantity must be between 0.1 and 100.').max(100, 'Serving quantity must be between 0.1 and 100.'),
  servingUnit: z.string().trim().max(30).default('serving'),
  calories: nonNegative.default(0),
  protein: nonNegative.default(0),
  carbs: nonNegative.default(0),
  fat: nonNegative.default(0)
});

exports.mealsQuery = z.object({ date: dayKey.optional() });
exports.trendsQuery = z.object({ days: z.coerce.number().int().min(3).max(90).default(14) });
exports.entrySearchQuery = z.object({ q: text(1, 80) });
exports.deleteMealItemParams = z.object({ date: dayKey, itemId: objectId });

const measurement = z.number().min(0).max(500).nullable().optional();

exports.progress = z.object({
  date: dayKey.optional(),
  weightKg: z.number().min(20, 'Weight must be between 20 and 500 kg.').max(500, 'Weight must be between 20 and 500 kg.').nullable().optional(),
  bodyFatPercent: z.number().min(0).max(80).nullable().optional(),
  measurements: z.object({ chestCm: measurement, waistCm: measurement, hipsCm: measurement, armCm: measurement, thighCm: measurement }).default({}),
  metrics: z.array(z.object({ label: text(1, 60), value: z.number(), unit: z.string().trim().max(20).default('') })).max(5).default([]),
  notes: z.string().trim().max(1000).default('')
}).refine(
  (v) => v.weightKg != null || v.bodyFatPercent != null || v.metrics.length > 0 || Object.values(v.measurements).some((x) => x != null),
  { message: 'Enter at least one measurement.' }
);

exports.progressQuery = z.object({ limit: z.coerce.number().int().min(1).max(365).default(180) });

exports.goal = z.object({
  title: text(2, 120),
  type: z.enum(C.GOAL_TYPES).default('workouts'),
  description: z.string().trim().max(400).default(''),
  targetValue: z.number().gt(0, 'Target must be greater than zero.'),
  startValue: z.number().optional(),
  currentValue: z.number().optional(),
  unit: z.string().trim().max(30).default(''),
  deadline: dayKey.nullable().optional(),
  autoTrack: z.boolean().optional()
});
exports.goalUpdate = exports.goal.partial().extend({ status: z.enum(['active', 'completed', 'paused']).optional() });
exports.weeklyTarget = z.object({ weeklyWorkouts: z.number().int().min(1).max(7) });

exports.calendarQuery = z.object({ from: dayKey, to: dayKey });
exports.calendarEntry = z.object({
  date: dayKey,
  type: z.enum(['workout', 'rest']).default('workout'),
  routineId: objectId.nullable().optional(),
  title: z.string().trim().max(100).default(''),
  notes: z.string().trim().max(300).default('')
});
exports.calendarUpdate = z.object({
  date: dayKey.optional(),
  status: z.enum(['planned', 'completed', 'skipped']).optional(),
  title: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(300).optional()
});

exports.idParam = z.object({ id: objectId });
