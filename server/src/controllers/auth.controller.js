const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret, nodeEnv, clientUrl } = require('../config/environment');
const { createRawToken, hashToken } = require('../utils/tokens');
const { requiredString, validEmail } = require('../middleware/validate');

function publicUser(user) {
  return { id: user._id, name: user.name, username: user.username, email: user.email, role: user.role, profilePicture: user.profilePicture, isEmailVerified: user.isEmailVerified, preferences: user.preferences, profile: user.profile, fitnessProfile: user.fitnessProfile, goals: user.goals, onboardingStep: user.onboardingStep, onboardingCompleted: user.onboardingCompleted };
}
const ACCESS_TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role, ver: user.tokenVersion || 0 }, jwtSecret, { expiresIn: '2h', issuer: 'formwell-api', audience: 'formwell-client' });
}
function setAuthCookie(res, token) {
  const { nodeEnv } = require('../config/environment');
  res.cookie('formwell_access', token, { httpOnly: true, secure: nodeEnv === 'production', sameSite: 'lax', path: '/', maxAge: ACCESS_TOKEN_TTL_MS });
}
function clearAuthCookie(res) {
  const { nodeEnv } = require('../config/environment');
  res.clearCookie('formwell_access', { httpOnly: true, secure: nodeEnv === 'production', sameSite: 'lax', path: '/' });
}
exports.register = async (req, res) => {
  const name = requiredString(req.body.name, 'Name', 2, 80);
  const username = requiredString(req.body.username, 'Username', 3, 24).toLowerCase();
  const email = validEmail(req.body.email);
  const password = requiredString(req.body.password, 'Password', 8, 128);
  if (!/^[a-z0-9_]+$/.test(username)) return res.status(400).json({ message: 'Username may contain lowercase letters, numbers, and underscores only.' });
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return res.status(400).json({ message: 'Password must contain at least one letter and one number.' });
  const exists = await User.findOne({ $or: [{ email }, { username }] });
  if (exists) return res.status(409).json({ message: exists.email === email ? 'An account with this email already exists.' : 'This username is already taken.' });
  const rawToken = createRawToken();
  const user = await User.create({
    name, username, email, passwordHash: await bcrypt.hash(password, 12),
    emailVerificationTokenHash: hashToken(rawToken), emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
  });
  const payload = { message: 'Account created. Verify your email to complete setup.', user: publicUser(user) };
  if (nodeEnv !== 'production') payload.verificationUrl = `${clientUrl.split(',')[0].trim()}/verify-email/${rawToken}`;
  res.status(201).json(payload);
};
exports.login = async (req, res) => {
  const email = validEmail(req.body.email);
  const password = requiredString(req.body.password, 'Password', 1, 128);
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  if (!user.isEmailVerified) return res.status(403).json({ message: 'Please verify your email before logging in.' });
  if (user.isActive === false) return res.status(403).json({ message: 'This account has been suspended. Please contact support.' });
  setAuthCookie(res, signToken(user));
  res.json({ message: 'Login successful.', user: publicUser(user), sessionExpiresIn: 7200 });
};
exports.verifyEmail = async (req, res) => {
  const tokenHash = hashToken(requiredString(req.params.token, 'Verification token', 20, 200));
  const user = await User.findOne({ emailVerificationTokenHash: tokenHash, emailVerificationExpires: { $gt: new Date() } }).select('+emailVerificationTokenHash +emailVerificationExpires');
  if (!user) return res.status(400).json({ message: 'This verification link is invalid or expired.' });
  user.isEmailVerified = true; user.emailVerificationTokenHash = undefined; user.emailVerificationExpires = undefined;
  await user.save();
  res.json({ message: 'Your email has been verified. You can now log in.' });
};
exports.forgotPassword = async (req, res) => {
  const email = validEmail(req.body.email);
  const user = await User.findOne({ email });
  const response = { message: 'If an account exists for that email, password reset instructions will be sent.' };
  if (user) {
    const rawToken = createRawToken();
    user.passwordResetTokenHash = hashToken(rawToken);
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    if (nodeEnv !== 'production') response.resetUrl = `${clientUrl.split(',')[0].trim()}/reset-password/${rawToken}`;
  }
  res.json(response);
};
exports.resetPassword = async (req, res) => {
  const tokenHash = hashToken(requiredString(req.body.token, 'Reset token', 20, 200));
  const password = requiredString(req.body.password, 'Password', 8, 128);
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return res.status(400).json({ message: 'Password must contain at least one letter and one number.' });
  const user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } }).select('+passwordResetTokenHash +passwordResetExpires +tokenVersion');
  if (!user) return res.status(400).json({ message: 'This reset link is invalid or expired.' });
  user.passwordHash = await bcrypt.hash(password, 12);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  user.passwordResetTokenHash = undefined; user.passwordResetExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can now log in.' });
};

exports.logout = async (req, res) => {
  const token = readCookie(req, 'formwell_access');
  if (token) { try { const payload = jwt.verify(token, jwtSecret, { issuer: 'formwell-api', audience: 'formwell-client' }); await User.findByIdAndUpdate(payload.sub, { $inc: { tokenVersion: 1 } }); } catch {} }
  clearAuthCookie(res); res.json({ message: 'You have been logged out.' });
};
exports.me = async (req, res) => {
  const token = readCookie(req, 'formwell_access');
  if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
  try { const payload = jwt.verify(token, jwtSecret, { issuer: 'formwell-api', audience: 'formwell-client' }); const user = await User.findById(payload.sub).select('+tokenVersion'); if (!user || payload.ver !== (user.tokenVersion || 0) || user.isActive === false || !user.isEmailVerified) return res.status(401).json({ message: 'Your session is no longer valid.' }); res.json({ user: publicUser(user) }); }
  catch { return res.status(401).json({ message: 'Your session has expired. Please log in again.' }); }
};
function readCookie(req, name) { const cookie = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(`${name}=`)); return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null; }
