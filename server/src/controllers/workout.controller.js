import WorkoutRoutine from "../models/WorkoutRoutine.js";

export async function listWorkouts(req, res, next) {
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