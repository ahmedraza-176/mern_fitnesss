module.exports = function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    profilePicture: user.profilePicture,
    isEmailVerified: user.isEmailVerified,
    profile: user.profile,
    fitnessProfile: user.fitnessProfile,
    goals: user.goals,
    preferences: user.preferences,
    onboardingStep: user.onboardingStep,
    onboardingCompleted: user.onboardingCompleted,
    createdAt: user.createdAt
  };
};
