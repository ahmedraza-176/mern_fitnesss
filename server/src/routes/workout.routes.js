const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const V = require('../validators/workout.validators');
const c = require('../controllers/workout.controller');

router.use(requireAuth);

router.get('/routines', asyncHandler(c.listRoutines));
router.post('/routines', validate({ body: V.routine }), asyncHandler(c.createRoutine));
router.get('/routines/:id', validate({ params: V.idParam }), asyncHandler(c.getRoutine));
router.patch('/routines/:id', validate({ params: V.idParam, body: V.routineUpdate }), asyncHandler(c.updateRoutine));
router.delete('/routines/:id', validate({ params: V.idParam }), asyncHandler(c.deleteRoutine));

router.get('/sessions', validate({ query: V.sessionQuery }), asyncHandler(c.listSessions));
router.post('/sessions', validate({ body: V.session }), asyncHandler(c.createSession));
router.get('/sessions/:id', validate({ params: V.idParam }), asyncHandler(c.getSession));
router.delete('/sessions/:id', validate({ params: V.idParam }), asyncHandler(c.deleteSession));

router.get('/records', asyncHandler(c.listRecords));
router.get('/analytics', validate({ query: V.analyticsQuery }), asyncHandler(c.analytics));

module.exports = router;
