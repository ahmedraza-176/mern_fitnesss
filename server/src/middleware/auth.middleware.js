const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret } = require('../config/environment');

function cookieValue(header, name) {
  const entry = (header || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

module.exports = async function requireAuth(req, res, next) {
  try {
    const token = cookieValue(req.headers.cookie, 'formwell_access');
    if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
    const payload = jwt.verify(token, jwtSecret, { issuer: 'formwell-api', audience: 'formwell-client' });
    const user = await User.findById(payload.sub).select('+tokenVersion');
    if (!user || payload.ver !== (user.tokenVersion || 0) || !user.isEmailVerified) return res.status(401).json({ message: 'Your session is no longer valid. Please log in again.' });
    if (user.isActive === false) return res.status(403).json({ message: 'This account has been suspended. Please contact support.' });
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Your session is invalid or has expired. Please log in again.' });
  }
};
