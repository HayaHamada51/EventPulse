const express = require("express");

const router = express.Router();

const {
  register,
  login,
} = require("../controllers/authController");

const {
  requireAuth,
  requireRole,
} = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  registerValidator,
  loginValidator,
} = require("../middleware/validators");

// =========================
// PUBLIC ROUTES
// =========================

router.post(
  "/register",
  registerValidator,
  validate,
  register
);

router.post(
  "/login",
  loginValidator,
  validate,
  login
);

// =========================
// PROTECTED ROUTES
// =========================

// Any logged-in user
router.get(
  "/profile",
  requireAuth,
  (req, res) => {
    res.status(200).json({
      status: "success",
      message: "You are authenticated",
      user: req.user,
    });
  }
);

// Admin only
router.get(
  "/admin-test",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    res.status(200).json({
      status: "success",
      message: "Welcome Admin",
      user: req.user,
    });
  }
);

module.exports = router;