const express = require("express");

const {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
} = require("../controllers/registrationController");

const { requireAuth } = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  registrationValidator,
  registrationIdParamValidator,
} = require("../middleware/validators");

const router = express.Router();

// Register current user for an event
router.post(
  "/",
  requireAuth,
  registrationValidator,
  validate,
  registerForEvent
);

// Get current user's registrations
router.get("/my", requireAuth, getMyRegistrations);

// Cancel current user's registration
router.delete(
  "/:id",
  requireAuth,
  registrationIdParamValidator,
  validate,
  cancelRegistration
);

module.exports = router;
