const { z, text, email, password } = require('./common');

const username = z.string().trim().toLowerCase().min(3, 'Username must be at least 3 characters.').max(24, 'Username must be at most 24 characters.')
  .regex(/^[a-z0-9_]+$/, 'Username may contain lowercase letters, numbers and underscores only.');

exports.register = z.object({
  name: text(2, 80),
  username,
  email,
  password,
  timeZone: z.string().max(80).optional()
});

exports.login = z.object({ email, password: z.string().min(1).max(128) });
exports.forgotPassword = z.object({ email });
exports.resetPassword = z.object({ token: z.string().min(20).max(200), password });
exports.tokenParam = z.object({ token: z.string().min(20).max(200) });
