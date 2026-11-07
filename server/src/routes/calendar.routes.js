const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const V = require('../validators/tracking.validators');
const c = require('../controllers/calendar.controller');

router.use(requireAuth);
router.get('/', validate({ query: V.calendarQuery }), asyncHandler(c.list));
router.post('/', validate({ body: V.calendarEntry }), asyncHandler(c.create));
router.patch('/:id', validate({ params: V.idParam, body: V.calendarUpdate }), asyncHandler(c.update));
router.delete('/:id', validate({ params: V.idParam }), asyncHandler(c.remove));

module.exports = router;
