const f = (name, category, servingSize, servingUnit, calories, protein, carbs, fat) => (
  { name, category, servingSize, servingUnit, calories, protein, carbs, fat, ownerId: null, isCustom: false }
);

module.exports = [
  f('Chicken breast, cooked', 'Protein', 100, 'g', 165, 31, 0, 3.6),
  f('Egg, boiled', 'Protein', 1, 'large egg', 78, 6.3, 0.6, 5.3),
  f('Salmon, cooked', 'Protein', 100, 'g', 206, 22, 0, 12),
  f('Tuna, canned in water', 'Protein', 100, 'g', 116, 26, 0, 1),
  f('Ground beef, lean, cooked', 'Protein', 100, 'g', 250, 26, 0, 15),
  f('Tofu, firm', 'Protein', 100, 'g', 144, 17, 3, 9),
  f('Whey protein powder', 'Protein', 30, 'g scoop', 120, 24, 3, 1.5),
  f('Chicken karahi', 'Local favourites', 100, 'g', 150, 14, 4, 9),

  f('Oats, dry', 'Grains', 40, 'g', 152, 5.3, 27, 2.7),
  f('White rice, cooked', 'Grains', 100, 'g', 130, 2.7, 28, 0.3),
  f('Brown rice, cooked', 'Grains', 100, 'g', 123, 2.7, 26, 1),
  f('Pasta, cooked', 'Grains', 100, 'g', 158, 5.8, 31, 0.9),
  f('Whole wheat bread', 'Grains', 1, 'slice', 80, 4, 14, 1.1),
  f('White bread', 'Grains', 1, 'slice', 75, 2.6, 14, 1),
  f('Corn flakes', 'Grains', 30, 'g', 113, 2.3, 25, 0.2),
  f('Sweet potato, baked', 'Grains', 100, 'g', 90, 2, 21, 0.2),
  f('Potato, boiled', 'Grains', 100, 'g', 87, 1.9, 20, 0.1),
  f('Roti / chapati (whole wheat)', 'Local favourites', 1, 'medium roti', 120, 3.5, 20, 3),
  f('Paratha, plain', 'Local favourites', 1, 'paratha', 200, 4, 26, 9),

  f('Lentils, cooked', 'Legumes', 100, 'g', 116, 9, 20, 0.4),
  f('Chickpeas, cooked', 'Legumes', 100, 'g', 164, 8.9, 27, 2.6),
  f('Daal (lentil curry)', 'Local favourites', 200, 'g (1 bowl)', 230, 14, 35, 4.5),

  f('Milk, 2%', 'Dairy', 240, 'ml', 122, 8, 12, 4.8),
  f('Greek yogurt, plain', 'Dairy', 170, 'g', 100, 17, 6, 0.7),
  f('Yogurt / raita, whole milk', 'Dairy', 100, 'g', 61, 3.5, 4.7, 3.3),
  f('Cottage cheese', 'Dairy', 100, 'g', 98, 11, 3.4, 4.3),
  f('Cheddar cheese', 'Dairy', 28, 'g', 113, 7, 0.4, 9.3),

  f('Banana', 'Fruit', 1, 'medium banana', 105, 1.3, 27, 0.4),
  f('Apple', 'Fruit', 1, 'medium apple', 95, 0.5, 25, 0.3),
  f('Orange', 'Fruit', 1, 'medium orange', 62, 1.2, 15, 0.2),
  f('Blueberries', 'Fruit', 100, 'g', 57, 0.7, 14, 0.3),
  f('Strawberries', 'Fruit', 100, 'g', 32, 0.7, 7.7, 0.3),
  f('Dates, Medjool', 'Fruit', 2, 'dates', 133, 0.8, 36, 0.1),

  f('Broccoli, cooked', 'Vegetables', 100, 'g', 35, 2.4, 7.2, 0.4),
  f('Spinach, raw', 'Vegetables', 100, 'g', 23, 2.9, 3.6, 0.4),
  f('Carrot, raw', 'Vegetables', 100, 'g', 41, 0.9, 10, 0.2),
  f('Tomato', 'Vegetables', 100, 'g', 18, 0.9, 3.9, 0.2),
  f('Cucumber', 'Vegetables', 100, 'g', 15, 0.7, 3.6, 0.1),

  f('Almonds', 'Nuts & fats', 28, 'g', 164, 6, 6, 14),
  f('Walnuts', 'Nuts & fats', 28, 'g', 185, 4.3, 3.9, 18.5),
  f('Peanut butter', 'Nuts & fats', 32, 'g (2 tbsp)', 190, 7, 7, 16),
  f('Avocado', 'Nuts & fats', 100, 'g', 160, 2, 8.5, 14.7),
  f('Olive oil', 'Nuts & fats', 14, 'g (1 tbsp)', 119, 0, 0, 13.5),

  f('Dark chocolate', 'Snacks & drinks', 28, 'g', 170, 2.2, 13, 12),
  f('Honey', 'Snacks & drinks', 21, 'g (1 tbsp)', 64, 0.1, 17, 0),
  f('Orange juice', 'Snacks & drinks', 240, 'ml', 112, 1.7, 26, 0.5),
  f('Cola', 'Snacks & drinks', 330, 'ml can', 139, 0, 35, 0),
  f('Milk tea (chai) with sugar', 'Local favourites', 200, 'ml cup', 90, 2.5, 13, 3)
];
