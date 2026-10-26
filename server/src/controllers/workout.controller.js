const WorkoutRoutine = require("../models/WorkoutRoutine.js")

const listWorkouts = async(req, res, next) => {
  try {
    const workouts = await WorkoutRoutine.find({
      userId: req.user.id
    })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    res.json({
      success: true,
      data: workouts
    });
  } catch (error) {
    next(error);
  }
}

module.exports = listWorkouts