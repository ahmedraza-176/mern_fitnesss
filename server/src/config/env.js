const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function required(key) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable "${key}". Copy server/.env.example to server/.env and fill it in.`);
  }
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (isProduction && jwtSecret.startsWith('replace_this')) {
  throw new Error('JWT_SECRET still has the placeholder value. Set a long random secret before running in production.');
}

const toBool = (value, fallback) => (value === undefined || value === '' ? fallback : String(value).toLowerCase() === 'true');
const toList = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);

module.exports = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/elevfit',
  jwtSecret,
  clientUrls: toList(process.env.CLIENT_URL || 'http://localhost:5173'),
  requireEmailVerification: toBool(process.env.REQUIRE_EMAIL_VERIFICATION, false),
  cookieSameSite: process.env.COOKIE_SAMESITE || 'lax',
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  ai: {
    provider: (process.env.AI_PROVIDER || 'openai').toLowerCase(),
    apiKey: process.env.AI_API_KEY || '',
    model: process.env.AI_MODEL || '',
    baseUrl: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')
  }
};
