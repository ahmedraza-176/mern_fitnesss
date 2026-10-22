const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Basic route
app.get("/", (req, res) => {
  res.json({
    message: "Fitness Tracker API is running",
  });
});

// API routes would be registered here
// app.use("/api/auth", authRoutes);
// app.use("/api/workouts", workoutRoutes);
// app.use("/api/nutrition", nutritionRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

module.exports = app;