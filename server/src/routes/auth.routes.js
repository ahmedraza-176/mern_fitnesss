const express = require("express");

const {
  register,
  login,
  logout,
  getMe,
} = require("../controllers/auth.controller.js");

const {
  authenticate,
  authorize,
} = require("../middleware/auth.middleware.js");

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Authenticated routes
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

// Admin-only example
router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the admin area.",
    });
  }
);

module.exports = router;