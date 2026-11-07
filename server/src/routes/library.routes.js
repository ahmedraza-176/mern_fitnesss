const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const V = require('../validators/library.validators');
const exercises = require('../controllers/exercise.controller');
const foods = require('../controllers/food.controller');

const exerciseRouter = express.Router();
exerciseRouter.use(requireAuth);
exerciseRouter.get('/', validate({ query: V.exerciseQuery }), asyncHandler(exercises.list));
exerciseRouter.post('/', validate({ body: V.exercise }), asyncHandler(exercises.create));
exerciseRouter.patch('/:id', validate({ params: V.idParam, body: V.exerciseUpdate }), asyncHandler(exercises.update));
exerciseRouter.delete('/:id', validate({ params: V.idParam }), asyncHandler(exercises.remove));

const foodRouter = express.Router();
foodRouter.use(requireAuth);
foodRouter.get('/', validate({ query: V.foodQuery }), asyncHandler(foods.list));
foodRouter.post('/', validate({ body: V.food }), asyncHandler(foods.create));
foodRouter.patch('/:id', validate({ params: V.idParam, body: V.foodUpdate }), asyncHandler(foods.update));
foodRouter.delete('/:id', validate({ params: V.idParam }), asyncHandler(foods.remove));

module.exports = { exerciseRouter, foodRouter };
