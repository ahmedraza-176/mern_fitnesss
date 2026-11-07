const jwt = require('jsonwebtoken');
const { jwtSecret, isProduction, cookieSameSite } = require('../config/env');

const COOKIE_NAME = 'elevfit_token';
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;      // 7 days
const JWT_OPTIONS = { issuer: 'elevfit-api', audience: 'elevfit-client' };

function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role, ver: user.tokenVersion || 0 }, jwtSecret, { ...JWT_OPTIONS, expiresIn: TOKEN_TTL_SECONDS });
}

function verifyToken(token) {
  return jwt.verify(token, jwtSecret, JWT_OPTIONS);
}

const cookieOptions = () => ({
  httpOnly: true,
  secure: isProduction || cookieSameSite === 'none',
  sameSite: cookieSameSite,
  path: '/'
});

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: TOKEN_TTL_SECONDS * 1000 });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

function readToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const header = req.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

module.exports = { COOKIE_NAME, signToken, verifyToken, setAuthCookie, clearAuthCookie, readToken };
