const rateLimit = require('express-rate-limit');
const { isProduction, isTest } = require('../config/env');

const make = (options) => rateLimit({
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => isTest,
  ...options
});

const authLimiter = make({
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 30 : 300,
  message: { message: 'Too many attempts. Please try again in a few minutes.' }
});

const supportLimiter = make({
  windowMs: 60 * 60 * 1000,
  limit: isProduction ? 8 : 100,
  message: { message: 'Too many support requests. Please try again later.' }
});

const aiLimiter = make({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => (req.user ? `user:${req.user._id}` : 'anonymous'),
  validate: { keyGeneratorIpFallback: false },
  message: { message: 'You are sending messages very quickly. Please wait a few minutes before asking again.' }
});

module.exports = { authLimiter, supportLimiter, aiLimiter };
