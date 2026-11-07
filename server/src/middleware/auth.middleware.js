const User = require('../models/User');
const { readToken, verifyToken } = require('../utils/authToken');
const { unauthorized, forbidden } = require('../utils/httpError');

async function loadUser(req) {
  const token = readToken(req);
  if (!token) throw unauthorized('Please log in to continue.');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw unauthorized('Your session is invalid or has expired. Please log in again.');
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user || payload.ver !== (user.tokenVersion || 0)) throw unauthorized('Your session is no longer valid. Please log in again.');
  if (user.isActive === false) throw forbidden('This account has been suspended. Please contact support.');
  return user;
}

async function requireAuth(req, res, next) {
  try {
    req.user = await loadUser(req);
    next();
  } catch (error) {
    next(error);
  }
}

async function requireAdmin(req, res, next) {
  try {
    req.user = await loadUser(req);
    if (req.user.role !== 'admin') throw forbidden('Administrator access is required.');
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireAuth, requireAdmin, loadUser };
