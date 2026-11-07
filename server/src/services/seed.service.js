const Exercise = require('../models/Exercise');
const Food = require('../models/Food');
const exercises = require('../seed/exercises');
const foods = require('../seed/foods');

async function ensureSeedData({ reset = false } = {}) {
  if (reset) {
    await Exercise.deleteMany({ ownerId: null });
    await Food.deleteMany({ ownerId: null });
  }
  const [exerciseCount, foodCount] = await Promise.all([
    Exercise.countDocuments({ ownerId: null }),
    Food.countDocuments({ ownerId: null })
  ]);
  if (!exerciseCount) {
    await Exercise.insertMany(exercises);
    console.log(`Seeded ${exercises.length} built-in exercises.`);
  }
  if (!foodCount) {
    await Food.insertMany(foods);
    console.log(`Seeded ${foods.length} built-in foods.`);
  }
}

module.exports = { ensureSeedData };
