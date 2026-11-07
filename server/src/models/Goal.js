const mongoose = require('mongoose');
const { GOAL_TYPES } = require('../config/constants');

const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: GOAL_TYPES, default: 'workouts' },
  description: { type: String, maxlength: 400, default: '' },
  targetValue: { type: Number, min: 0, required: true },
  startValue: { type: Number, default: 0 },
  currentValue: { type: Number, default: 0 },
  unit: { type: String, maxlength: 30, default: '' },
  deadline: { type: Date, default: null },
  status: { type: String, enum: ['active', 'completed', 'paused'], default: 'active' },
  autoTrack: { type: Boolean, default: false },
  milestones: {
    type: [new mongoose.Schema({ percent: Number, reachedAt: { type: Date, default: Date.now } }, { _id: false })],
    default: []
  }
}, { timestamps: true, versionKey: false });

goalSchema.index({ userId: 1, status: 1, deadline: 1 });

module.exports = mongoose.model('Goal', goalSchema);
