const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exerciseKey: { type: String, required: true },
  exerciseName: { type: String, required: true },
  best1RM: { type: Number, default: 0 },
  bestWeightKg: { type: Number, default: 0 },
  bestWeightReps: { type: Number, default: 0 },
  maxReps: { type: Number, default: 0 },
  achievedAt: { type: Date, default: Date.now },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutSession', default: null }
}, { timestamps: true, versionKey: false });

recordSchema.index({ userId: 1, exerciseKey: 1 }, { unique: true });

module.exports = mongoose.model('PersonalRecord', recordSchema);
