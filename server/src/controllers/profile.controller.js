const bcrypt = require('bcryptjs');
const User = require('../models/User');
const WorkoutRoutine = require('../models/WorkoutRoutine');
const WorkoutSession = require('../models/WorkoutSession');
const ScheduledWorkout = require('../models/ScheduledWorkout');
const PersonalRecord = require('../models/PersonalRecord');
const MealLog = require('../models/MealLog');
const ProgressEntry = require('../models/ProgressEntry');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const AiConversation = require('../models/AiConversation');
const Food = require('../models/Food');
const Exercise = require('../models/Exercise');
const publicUser = require('../utils/publicUser');
const { signToken, setAuthCookie, clearAuthCookie } = require('../utils/authToken');
const { keyToDate } = require('../utils/dates');
const { badRequest, unauthorized } = require('../utils/httpError');
const { publicUrlFor, deletePublicFile } = require('../utils/upload');

exports.getProfile = async (req, res) => res.json({ user: publicUser(req.user) });

exports.uploadPicture = async (req, res) => {
  if (!req.file) throw badRequest('No image was uploaded.');
  const user = req.user;
  const previous = user.profilePicture;
  user.profilePicture = publicUrlFor('avatars', req.file);
  await user.save();
  if (previous) await deletePublicFile(previous);
  res.json({ message: 'Profile picture updated.', user: publicUser(user) });
};

exports.removePicture = async (req, res) => {
  const user = req.user;
  if (user.profilePicture) {
    await deletePublicFile(user.profilePicture);
    user.profilePicture = '';
    await user.save();
  }
  res.json({ message: 'Profile picture removed.', user: publicUser(user) });
};

exports.updateDetails = async (req, res) => {
  const user = req.user;
  const { name, profilePicture, dateOfBirth, gender, heightCm, bio } = req.valid.body;

  if (name !== undefined) user.name = name;
  if (profilePicture !== undefined) user.profilePicture = profilePicture;
  if (dateOfBirth !== undefined) {
    if (dateOfBirth && dateOfBirth > new Date().toISOString().slice(0, 10)) throw badRequest('Enter a valid date of birth.');
    user.profile.dateOfBirth = dateOfBirth ? keyToDate(dateOfBirth) : null;
  }
  if (gender !== undefined) user.profile.gender = gender;
  if (heightCm !== undefined) user.profile.heightCm = heightCm;
  if (bio !== undefined) user.profile.bio = bio;

  user.onboardingStep = Math.max(user.onboardingStep, 1);
  await user.save();
  res.json({ message: 'Profile saved.', user: publicUser(user) });
};

exports.updatePreferences = async (req, res) => {
  const user = req.user;
  const b = req.valid.body;

  for (const key of ['experience', 'activityLevel', 'preferredWorkouts', 'availableDays', 'sessionMinutes']) {
    if (b[key] !== undefined) user.fitnessProfile[key] = Array.isArray(b[key]) ? [...new Set(b[key])] : b[key];
  }
  for (const key of ['units', 'theme', 'remindersEnabled', 'reminderTime', 'timeZone', 'emailUpdates', 'calorieTarget']) {
    if (b[key] !== undefined) user.preferences[key] = b[key];
  }

  user.onboardingStep = Math.max(user.onboardingStep, 2);
  await user.save();
  res.json({ message: 'Preferences saved.', user: publicUser(user) });
};

exports.saveOnboardingGoals = async (req, res) => {
  const user = req.user;
  const { goals, weeklyWorkouts, targetWeight, targetDate } = req.valid.body;
  if (targetDate && targetDate < new Date().toISOString().slice(0, 10)) throw badRequest('Target date must be today or in the future.');

  user.goals = goals.map((type) => ({
    type,
    weeklyWorkouts,
    ...(targetWeight ? { targetWeight } : {}),
    ...(targetDate ? { targetDate: keyToDate(targetDate) } : {})
  }));
  user.onboardingStep = 3;
  user.onboardingCompleted = true;
  await user.save();
  res.json({ message: 'You are all set. Your fitness profile is ready.', user: publicUser(user) });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.valid.body;
  const user = await User.findById(req.user._id).select('+passwordHash +tokenVersion');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw unauthorized('Your current password is incorrect.');
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion = (user.tokenVersion || 0) + 1;     
  await user.save();
  setAuthCookie(res, signToken(user));        
  res.json({ message: 'Password changed.' });
};

exports.deleteAccount = async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(req.valid.body.password, user.passwordHash))) throw unauthorized('Password is incorrect.');
  if (user.role === 'admin' && (await User.countDocuments({ role: 'admin', isActive: { $ne: false } })) <= 1) {
    throw badRequest('You are the only administrator. Promote another user before deleting this account.');
  }
  const userId = user._id;
  await Promise.all([
    WorkoutRoutine, WorkoutSession, ScheduledWorkout, PersonalRecord, MealLog, ProgressEntry, Goal, Notification, AiConversation
  ].map((Model) => Model.deleteMany({ userId })));
  await Promise.all([Food, Exercise].map((Model) => Model.deleteMany({ ownerId: userId })));
  await User.deleteOne({ _id: userId });
  clearAuthCookie(res);
  res.json({ message: 'Your account and all of its data have been deleted.' });
};
