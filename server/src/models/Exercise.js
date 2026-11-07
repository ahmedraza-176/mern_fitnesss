const mongoose = require('mongoose');
const { MUSCLE_GROUPS, EQUIPMENT, EXERCISE_DIFFICULTY } = require('../config/constants');

const exerciseSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  muscleGroup: { type: String, enum: MUSCLE_GROUPS, default: 'Full body' },
  secondaryMuscles: { type: [String], default: [] },
  equipment: { type: String, enum: EQUIPMENT, default: 'Bodyweight' },
  difficulty: { type: String, enum: EXERCISE_DIFFICULTY, default: 'beginner' },
  instructions: { type: [String], default: [] },
  isCustom: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

exerciseSchema.index({ ownerId: 1, name: 1 });

module.exports = mongoose.model('Exercise', exerciseSchema);
