const express = require("express")
const listWorkouts = require("../controllers/workout.controller.js")
const requireAuth = require("../middleware/auth.middleware.js")
// import { Router } from "express";
// import {listWorkouts,createWorkout} from "../controllers/workout.controller.js";
// import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", listWorkouts);
router.post("/", createWorkout);

module.exports = router;