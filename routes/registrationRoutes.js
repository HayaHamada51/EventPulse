const express = require("express");

const {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
} = require("../controllers/registrationController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  registrationValidator,
} = require("../middleware/validators");

const router = express.Router();

// =========================
// Registration Routes
// =========================

// Register current user for an event
router.post(
  "/",
  requireAuth,
  registrationValidator,
  validate,
  registerForEvent
);

// Get current user's registrations
router.get(
  "/my",
  requireAuth,
  getMyRegistrations
);

// Delete current user's registration
router.delete(
  "/:id",
  requireAuth,
  cancelRegistration
);

module.exports = router;