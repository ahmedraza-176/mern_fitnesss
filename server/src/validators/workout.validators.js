const { z, objectId, dayKey, text, page, limit } = require('./common');
const C = require('../config/constants');

const plannedSet = z.object({
  reps: z.number().min(0).max(1000),
  weightKg: z.number().min(0).max(2000).default(0),
  restSeconds: z.number().int().min(0).max(3600).default(60)
});

const routineExercise = z.object({
  exerciseId: objectId.nullable().optional(),
  name: text(1, 100),
  muscleGroup: z.enum(C.MUSCLE_GROUPS).default('Full body'),
  sets: z.array(plannedSet).min(1).max(30),
  notes: z.string().trim().max(300).default('')
});

exports.routine = z.object({
  name: text(2, 100),
  description: z.string().trim().max(500).default(''),
  category: z.enum(C.WORKOUT_CATEGORIES).default('strength'),
  scheduledDays: z.array(z.enum(C.WEEKDAYS)).max(7).default([]),
  tags: z.array(text(1, 30)).max(10).default([]),
  exercises: z.array(routineExercise).max(60).default([])
});
exports.routineUpdate = exports.routine.partial();

const loggedSet = z.object({
  reps: z.number().min(0).max(1000),
  weightKg: z.number().min(0).max(2000).default(0),
  completed: z.boolean().default(true)
});

const loggedExercise = z.object({
  exerciseId: objectId.nullable().optional(),
  name: text(1, 100),
  muscleGroup: z.string().trim().max(40).default('Full body'),
  sets: z.array(loggedSet).max(30)
});

exports.session = z.object({
  routineId: objectId.nullable().optional(),
  scheduledId: objectId.nullable().optional(),
  name: text(2, 100),
  category: z.string().trim().max(30).default('strength'),
  date: dayKey.optional(),
  startedAt: z.iso.datetime().optional(),
  durationMinutes: z.number().min(0).max(1440).default(0),
  exercises: z.array(loggedExercise).max(60).default([]),
  notes: z.string().trim().max(1000).default('')
});

exports.sessionQuery = z.object({
  search: z.string().trim().max(80).optional(),
  category: z.string().trim().max(30).optional(),
  from: dayKey.optional(),
  to: dayKey.optional(),
  page,
  limit: limit(100, 30)
});

exports.analyticsQuery = z.object({
  weeks: z.coerce.number().int().min(2).max(26).default(8),
  exercise: z.string().trim().max(100).optional()
});

exports.idParam = z.object({ id: objectId });
