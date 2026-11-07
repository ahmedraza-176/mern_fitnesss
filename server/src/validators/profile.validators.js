const { z, text, password, dayKey } = require('./common');
const C = require('../config/constants');

exports.details = z.object({
  name: text(2, 80).optional(),
  profilePicture: z.string().trim().max(500).refine((v) => v === '' || /^https?:\/\//i.test(v) || v.startsWith('/uploads/'), 'Profile picture must be a valid image URL.').optional(),
  dateOfBirth: dayKey.nullable().optional(),
  gender: z.enum(['prefer_not_to_say', 'female', 'male', 'non_binary']).optional(),
  heightCm: z.number().min(80, 'Height must be between 80 and 250 cm.').max(250, 'Height must be between 80 and 250 cm.').nullable().optional(),
  bio: z.string().trim().max(240).optional()
});

exports.preferences = z.object({
  experience: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'very_active']).optional(),
  preferredWorkouts: z.array(z.enum(C.PREFERRED_WORKOUTS)).max(8).optional(),
  availableDays: z.array(z.enum(C.WEEKDAYS)).min(1, 'Select at least one training day.').optional(),
  sessionMinutes: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60), z.literal(90)]).optional(),
  units: z.enum(['metric', 'imperial']).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  remindersEnabled: z.boolean().optional(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a valid reminder time.').optional(),
  timeZone: z.string().max(80).optional(),
  emailUpdates: z.boolean().optional(),
  calorieTarget: z.number().int().min(800).max(10000).optional()
});

exports.onboardingGoals = z.object({
  goals: z.array(z.enum(C.ONBOARDING_GOALS)).min(1, 'Select at least one fitness goal.'),
  weeklyWorkouts: z.number().int().min(1, 'Weekly workouts must be between 1 and 7.').max(7, 'Weekly workouts must be between 1 and 7.'),
  targetWeight: z.number().min(20).max(500).nullable().optional(),
  targetDate: dayKey.nullable().optional()
});

exports.changePassword = z.object({ currentPassword: z.string().min(1).max(128), newPassword: password });
exports.deleteAccount = z.object({ password: z.string().min(1).max(128) });
