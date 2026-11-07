const mongoose = require('mongoose');
const { MEAL_TYPES } = require('../config/constants');

const mealItemSchema = new mongoose.Schema({
  foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', default: null },
  name: { type: String, required: true, maxlength: 120 },
  servingQuantity: { type: Number, min: 0.1, max: 100, required: true },
  servingUnit: { type: String, default: 'serving', maxlength: 30 },
  calories: { type: Number, min: 0, default: 0 },
  protein: { type: Number, min: 0, default: 0 },
  carbs: { type: Number, min: 0, default: 0 },
  fat: { type: Number, min: 0, default: 0 },
  imageUrl: { type: String, default: '', maxlength: 500 }
});

const mealSchema = new mongoose.Schema({
  type: { type: String, enum: MEAL_TYPES, required: true },
  items: { type: [mealItemSchema], default: [] }
});

const mealLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  meals: { type: [mealSchema], default: [] }
}, { timestamps: true, versionKey: false });

mealLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('MealLog', mealLogSchema);
