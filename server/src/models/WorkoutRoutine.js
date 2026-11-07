const mongoose = require('mongoose');
const { MUSCLE_GROUPS, WORKOUT_CATEGORIES, WEEKDAYS } = require('../config/constants');

const plannedSetSchema = new mongoose.Schema({
  reps: { type: Number, min: 0, max: 1000, default: 10 },
  weightKg: { type: Number, min: 0, max: 2000, default: 0 },
  restSeconds: { type: Number, min: 0, max: 3600, default: 60 }
}, { _id: false });

const routineExerciseSchema = new mongoose.Schema({
  exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', default: null },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  muscleGroup: { type: String, enum: MUSCLE_GROUPS, default: 'Full body' },
  sets: { type: [plannedSetSchema], default: () => [{ reps: 10, weightKg: 0, restSeconds: 60 }] },
  notes: { type: String, maxlength: 300, default: '' }
});

const routineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 500, default: '' },
  category: { type: String, enum: WORKOUT_CATEGORIES, default: 'strength' },
  scheduledDays: { type: [{ type: String, enum: WEEKDAYS }], default: [] },
  tags: { type: [String], default: [] },
  exercises: { type: [routineExerciseSchema], default: [] }
}, { timestamps: true, versionKey: false });

routineSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('WorkoutRoutine', routineSchema);
