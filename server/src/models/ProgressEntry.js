const mongoose = require('mongoose');

const measurement = { type: Number, min: 0, max: 500, default: null };

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  weightKg: { type: Number, min: 20, max: 500, default: null },
  bodyFatPercent: { type: Number, min: 0, max: 80, default: null },
  measurements: { chestCm: measurement, waistCm: measurement, hipsCm: measurement, armCm: measurement, thighCm: measurement },
  metrics: {
    type: [new mongoose.Schema({
      label: { type: String, required: true, trim: true, maxlength: 60 },
      value: { type: Number, required: true },
      unit: { type: String, maxlength: 20, default: '' }
    }, { _id: false })],
    default: []
  },
  notes: { type: String, maxlength: 1000, default: '' }
}, { timestamps: true, versionKey: false });

progressSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('ProgressEntry', progressSchema);
