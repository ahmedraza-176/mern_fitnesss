const mongoose = require('mongoose');

const loggedSetSchema = new mongoose.Schema({
  reps: { type: Number, min: 0, max: 1000, default: 0 },
  weightKg: { type: Number, min: 0, max: 2000, default: 0 },
  completed: { type: Boolean, default: true },
  isPR: { type: Boolean, default: false }
}, { _id: false });

const loggedExerciseSchema = new mongoose.Schema({
  exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', default: null },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  muscleGroup: { type: String, default: 'Full body' },
  sets: { type: [loggedSetSchema], default: [] }
});

const newRecordSchema = new mongoose.Schema({
  exercise: String,
  kind: { type: String, enum: ['1rm', 'weight', 'reps'] },
  value: Number,
  previous: { type: Number, default: 0 }
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, default: 'strength' },
  dateKey: { type: String, required: true },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
  durationMinutes: { type: Number, min: 0, max: 1440, default: 0 },
  exercises: { type: [loggedExerciseSchema], default: [] },
  notes: { type: String, maxlength: 1000, default: '' },
  status: { type: String, enum: ['in_progress', 'completed', 'cancelled'], default: 'completed' },
  volumeKg: { type: Number, default: 0 },
  totalSets: { type: Number, default: 0 },
  newRecords: { type: [newRecordSchema], default: [] }
}, { timestamps: true, versionKey: false });

sessionSchema.index({ userId: 1, dateKey: -1 });
sessionSchema.index({ userId: 1, startedAt: -1 });

module.exports = mongoose.model('WorkoutSession', sessionSchema);
