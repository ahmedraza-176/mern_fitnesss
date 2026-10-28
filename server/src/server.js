require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth.routes.js");
const errorMiddleware = require("./middleware/error.middleware.js");

const app = express();
const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    throw new Error("MONGODB_URI and JWT_SECRET must be configured.");
  }

  if (Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }

  app.disable("x-powered-by");

  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.use("/api/auth", authRoutes);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: "Route not found.",
    });
  });

  app.use(errorMiddleware);

  await mongoose.connect(process.env.MONGODB_URI);

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});