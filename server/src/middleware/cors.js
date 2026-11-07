const cors = require('cors');
const { clientUrls, isProduction } = require('../config/env');

const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/;

function isAllowedOrigin(origin) {
  if (!origin) return true;               
  if (clientUrls.includes(origin)) return true;
  return !isProduction && LOCAL_ORIGIN.test(origin);
}

const corsMiddleware = cors({
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) return callback(null, true);
    return callback(new Error(`CORS: origin ${origin} is not allowed. Add it to CLIENT_URL in server/.env.`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

function blockForeignOrigins(req, res, next) {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isAllowedOrigin(req.get('origin'))) {
    return res.status(403).json({ message: 'Request origin is not allowed.' });
  }
  next();
}

module.exports = { corsMiddleware, blockForeignOrigins, isAllowedOrigin };
