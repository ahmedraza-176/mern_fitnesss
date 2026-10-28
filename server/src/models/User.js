// const mongoose = require("mongoose");

// const userSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//       minlength: 2,
//       maxlength: 80,
//     },

//     email: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//       trim: true,
//       maxlength: 254,
//       index: true,
//     },

//     passwordHash: {
//       type: String,
//       required: true,
//       select: false,
//     },

//     role: {
//       type: String,
//       enum: ["user", "admin"],
//       default: "user",
//     },
//   },
//   {
//     timestamps: true,
//     versionKey: false,
//   }
// );

// module.exports = mongoose.model("User", userSchema);



// // const mongoose = require("mongoose");

// // const userSchema = new mongoose.Schema(
// //   {
// //     name: {
// //       type: String,
// //       required: true,
// //       trim: true,
// //       maxlength: 100
// //     },

// //     username: {
// //       type: String,
// //       required: true,
// //       unique: true,
// //       lowercase: true,
// //       trim: true,
// //       maxlength: 30
// //     },

// //     email: {
// //       type: String,
// //       required: true,
// //       unique: true,
// //       lowercase: true,
// //       trim: true
// //     },

// //     passwordHash: {
// //       type: String,
// //       required: true,
// //       select: false
// //     },

// //     role: {
// //       type: String,
// //       enum: ["user", "admin"],
// //       default: "user"
// //     }

// //     // preferences: {
// //     //   weightUnit: {
// //     //     type: String,
// //     //     enum: ["kg", "lb"],
// //     //     default: "kg"
// //     //   },

// //     //   measurementUnit: {
// //     //     type: String,
// //     //     enum: ["cm", "in"],
// //     //     default: "cm"
// //     //   },

// //     //   theme: {
// //     //     type: String,
// //     //     enum: ["light", "dark", "system"],
// //     //     default: "system"
// //     //   }
// //     // }
// //   },
// //   {
// //     timestamps: true
// //   }
// // );

// // module.exports("User", userSchema)

const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  type: { type: String, enum: ['lose_weight', 'build_muscle', 'get_stronger', 'improve_endurance', 'stay_active', 'general_fitness'], required: true },
  targetWeight: { type: Number, min: 20, max: 500 },
  weeklyWorkouts: { type: Number, min: 1, max: 14, default: 3 },
  targetDate: { type: Date },
  completed: { type: Boolean, default: false }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 24, match: /^[a-z0-9_]+$/ },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  tokenVersion: { type: Number, default: 0, select: false },
  isActive: { type: Boolean, default: true },
  profilePicture: { type: String, default: '' },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationTokenHash: { type: String, select: false },
  emailVerificationExpires: { type: Date, select: false },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  profile: {
    dateOfBirth: { type: Date, default: null },
    gender: { type: String, enum: ['prefer_not_to_say', 'female', 'male', 'non_binary'], default: 'prefer_not_to_say' },
    heightCm: { type: Number, min: 80, max: 250, default: null },
    bio: { type: String, maxlength: 240, default: '' }
  },
  fitnessProfile: {
    experience: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    activityLevel: { type: String, enum: ['sedentary', 'light', 'moderate', 'very_active'], default: 'moderate' },
    preferredWorkouts: { type: [String], default: [] },
    availableDays: { type: [String], default: ['Monday', 'Wednesday', 'Friday'] },
    sessionMinutes: { type: Number, enum: [15, 30, 45, 60, 90], default: 30 }
  },
  goals: { type: [goalSchema], default: [] },
  preferences: {
    units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    remindersEnabled: { type: Boolean, default: true },
    reminderTime: { type: String, default: '18:00', match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    timeZone: { type: String, default: 'UTC' },
    emailUpdates: { type: Boolean, default: false }
  },
  onboardingStep: { type: Number, min: 0, max: 3, default: 0 },
  onboardingCompleted: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
