import { Router } from "express";
import {
  listWorkouts,
  createWorkout
} from "../controllers/workout.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", listWorkouts);
router.post("/", createWorkout);

export default router;