const express = require("express");
const cors = require("cors");
// const helmet = require("helmet")
// const cooikeParser = require("cookie-parser")
// const authRoutes = require("./routes/auth.routes")
// const workoutRoutes = require("./routes/workout.routes")
// const {notFound} = require("./middleware/notFound.middleware")
// // const {errorHanlde} = require("./middleware/error.middleware")

const app = express();

// // Middleware
// app.use(helmet());

app.use(cors({origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json({limit: "100kb"}));

// app.use(cooikeParser());

// // Basic route
// app.get("/", (req, res) => {
//   res.json({
//     message: "Fitness Tracker API is running",
//   });
// });

// app.get("/api/v1/health", (req,res) => {
//   res.json({status: "ok"});
// });

// app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/workouts", workoutRoutes);

// app.use(notFound);
// app.use(errorHandler);

// // API routes would be registered here
// // app.use("/api/auth", authRoutes);
// // app.use("/api/workouts", workoutRoutes);
// // app.use("/api/nutrition", nutritionRoutes);

// // Handle unknown routes
// app.use((req, res) => {
//   res.status(404).json({
//     message: "Route not found",
//   });
// });

module.exports = app;