const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiters');
const V = require('../validators/auth.validators');
const c = require('../controllers/auth.controller');

router.get('/me', asyncHandler(c.me));
router.post('/logout', asyncHandler(c.logout));

router.post('/register', authLimiter, validate({ body: V.register }), asyncHandler(c.register));
router.post('/login', authLimiter, validate({ body: V.login }), asyncHandler(c.login));
router.get('/verify-email/:token', authLimiter, validate({ params: V.tokenParam }), asyncHandler(c.verifyEmail));
router.post('/forgot-password', authLimiter, validate({ body: V.forgotPassword }), asyncHandler(c.forgotPassword));
router.post('/reset-password', authLimiter, validate({ body: V.resetPassword }), asyncHandler(c.resetPassword));

module.exports = router;
