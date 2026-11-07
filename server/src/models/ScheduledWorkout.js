const mongoose = require('mongoose');

const scheduledSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  dateKey: { type: String, required: true },
  type: { type: String, enum: ['workout', 'rest'], default: 'workout' },
  routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
  title: { type: String, trim: true, maxlength: 100, default: '' },
  notes: { type: String, maxlength: 300, default: '' },
  status: { type: String, enum: ['planned', 'completed', 'skipped'], default: 'planned' },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutSession', default: null }
}, { timestamps: true, versionKey: false });

scheduledSchema.index({ userId: 1, dateKey: 1 });

module.exports = mongoose.model('ScheduledWorkout', scheduledSchema);
