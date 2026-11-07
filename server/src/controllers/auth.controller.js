const bcrypt = require('bcryptjs');
const User = require('../models/User');
const config = require('../config/env');
const { createRawToken, hashToken } = require('../utils/tokens');
const { signToken, setAuthCookie, clearAuthCookie } = require('../utils/authToken');
const { loadUser } = require('../middleware/auth.middleware');
const publicUser = require('../utils/publicUser');
const { badRequest, unauthorized, forbidden, conflict } = require('../utils/httpError');

const BCRYPT_ROUNDS = 12;
const firstClientUrl = () => config.clientUrls[0] || 'http://localhost:5173';

function promoteConfiguredAdmin(user) {
  if (config.adminEmail && user.email === config.adminEmail && user.role !== 'admin') user.role = 'admin';
}

exports.register = async (req, res) => {
  const { name, username, email, password, timeZone } = req.valid.body;

  const existing = await User.findOne({ $or: [{ email }, { username }] }).select('email username');
  if (existing) throw conflict(existing.email === email ? 'An account with this email already exists.' : 'This username is already taken.');

  const user = new User({ name, username, email, passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS) });
  if (timeZone) user.preferences.timeZone = timeZone;
  promoteConfiguredAdmin(user);

  if (!config.requireEmailVerification) {
    user.isEmailVerified = true;
    await user.save();
    setAuthCookie(res, signToken(user));
    return res.status(201).json({ message: 'Account created. Welcome to ElevFit!', requiresVerification: false, user: publicUser(user) });
  }

  const rawToken = createRawToken();
  user.emailVerificationTokenHash = hashToken(rawToken);
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  const payload = { message: 'Account created. Please verify your email to continue.', requiresVerification: true, user: publicUser(user) };
  if (!config.isProduction) payload.verificationUrl = `${firstClientUrl()}/verify-email/${rawToken}`;
  res.status(201).json(payload);
};

exports.login = async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw unauthorized('Email or password is incorrect.');
  if (!user.isEmailVerified) throw forbidden('Please verify your email before logging in.');
  if (user.isActive === false) throw forbidden('This account has been suspended. Please contact support.');

  if (config.adminEmail && user.email === config.adminEmail && user.role !== 'admin') {
    user.role = 'admin';
    await user.save();
  }
  setAuthCookie(res, signToken(user));
  res.json({ message: 'Login successful.', user: publicUser(user) });
};

exports.logout = async (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'You have been logged out.' });
};

exports.me = async (req, res) => {
  const user = await loadUser(req);
  res.json({ user: publicUser(user) });
};

exports.verifyEmail = async (req, res) => {
  const tokenHash = hashToken(req.valid.params.token);
  const user = await User.findOne({ emailVerificationTokenHash: tokenHash, emailVerificationExpires: { $gt: new Date() } })
    .select('+emailVerificationTokenHash +emailVerificationExpires');
  if (!user) throw badRequest('This verification link is invalid or has expired.');
  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
  res.json({ message: 'Your email has been verified. You can now log in.' });
};

exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.valid.body.email });
  const response = { message: 'If an account exists for that email, password reset instructions will be sent.' };
  if (user) {
    const rawToken = createRawToken();
    user.passwordResetTokenHash = hashToken(rawToken);
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    if (!config.isProduction) response.resetUrl = `${firstClientUrl()}/reset-password/${rawToken}`;
  }
  res.json(response);
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.valid.body;
  const user = await User.findOne({ passwordResetTokenHash: hashToken(token), passwordResetExpires: { $gt: new Date() } })
    .select('+passwordResetTokenHash +passwordResetExpires +tokenVersion');
  if (!user) throw badRequest('This reset link is invalid or has expired.');
  user.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  user.tokenVersion = (user.tokenVersion || 0) + 1;         
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can now log in.' });
};
