const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { mealImageUpload } = require('../utils/upload');
const V = require('../validators/tracking.validators');
const nutrition = require('../controllers/nutrition.controller');
const progress = require('../controllers/progress.controller');
const goals = require('../controllers/goal.controller');

const nutritionRouter = express.Router();
nutritionRouter.use(requireAuth);
nutritionRouter.get('/meals', validate({ query: V.mealsQuery }), asyncHandler(nutrition.getMeals));
nutritionRouter.post('/meals/items', validate({ body: V.addMealItem }), asyncHandler(nutrition.addMealItem));
nutritionRouter.delete('/meals/:date/items/:itemId', validate({ params: V.deleteMealItemParams }), asyncHandler(nutrition.deleteMealItem));
nutritionRouter.post('/meals/:date/items/:itemId/image', validate({ params: V.deleteMealItemParams }), mealImageUpload.single('image'), asyncHandler(nutrition.uploadMealItemImage));
nutritionRouter.get('/trends', validate({ query: V.trendsQuery }), asyncHandler(nutrition.trends));
nutritionRouter.get('/search', validate({ query: V.entrySearchQuery }), asyncHandler(nutrition.searchEntries));

const progressRouter = express.Router();
progressRouter.use(requireAuth);
progressRouter.get('/', validate({ query: V.progressQuery }), asyncHandler(progress.list));
progressRouter.post('/', validate({ body: V.progress }), asyncHandler(progress.create));
progressRouter.delete('/:id', validate({ params: V.idParam }), asyncHandler(progress.remove));

const goalRouter = express.Router();
goalRouter.use(requireAuth);
goalRouter.get('/summary', asyncHandler(goals.summary));
goalRouter.put('/weekly-target', validate({ body: V.weeklyTarget }), asyncHandler(goals.setWeeklyTarget));
goalRouter.get('/', asyncHandler(goals.list));
goalRouter.post('/', validate({ body: V.goal }), asyncHandler(goals.create));
goalRouter.patch('/:id', validate({ params: V.idParam, body: V.goalUpdate }), asyncHandler(goals.update));
goalRouter.delete('/:id', validate({ params: V.idParam }), asyncHandler(goals.remove));

module.exports = { nutritionRouter, progressRouter, goalRouter };
