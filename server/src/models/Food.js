const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  brand: { type: String, maxlength: 100, default: '' },
  category: { type: String, maxlength: 40, default: 'Other' },
  servingSize: { type: Number, min: 0.1, default: 100 },
  servingUnit: { type: String, default: 'g', maxlength: 30 },
  calories: { type: Number, min: 0, default: 0 },
  protein: { type: Number, min: 0, default: 0 },
  carbs: { type: Number, min: 0, default: 0 },
  fat: { type: Number, min: 0, default: 0 },
  isCustom: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

foodSchema.index({ ownerId: 1, name: 1 });

module.exports = mongoose.model('Food', foodSchema);
