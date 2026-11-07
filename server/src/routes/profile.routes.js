const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { authLimiter } = require('../middleware/rateLimiters');
const { avatarUpload } = require('../utils/upload');
const V = require('../validators/profile.validators');
const c = require('../controllers/profile.controller');

router.use(requireAuth);
router.get('/', asyncHandler(c.getProfile));
router.post('/picture', avatarUpload.single('image'), asyncHandler(c.uploadPicture));
router.delete('/picture', asyncHandler(c.removePicture));
router.patch('/details', validate({ body: V.details }), asyncHandler(c.updateDetails));
router.patch('/preferences', validate({ body: V.preferences }), asyncHandler(c.updatePreferences));
router.put('/goals', validate({ body: V.onboardingGoals }), asyncHandler(c.saveOnboardingGoals));
router.patch('/password', authLimiter, validate({ body: V.changePassword }), asyncHandler(c.changePassword));
router.delete('/', authLimiter, validate({ body: V.deleteAccount }), asyncHandler(c.deleteAccount));

module.exports = router;
