const { z } = require('zod');
const { isDayKey } = require('../utils/dates');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const dayKey = z.string().refine(isDayKey, 'Use the date format YYYY-MM-DD');
const text = (min, max) => z.string().trim().min(min).max(max);
const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Please provide a valid email address.'));
const password = z.string().min(8, 'Password must be at least 8 characters.').max(128)
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Password must contain at least one letter and one number.');

const page = z.coerce.number().int().min(1).default(1);
const limit = (max = 50, def = 20) => z.coerce.number().int().min(1).max(max).default(def);

module.exports = { z, objectId, dayKey, text, email, password, page, limit };
