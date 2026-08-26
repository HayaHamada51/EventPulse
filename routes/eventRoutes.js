const express = require("express");

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");

const {
  requireAuth,
  requireRole,
} = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  createEventValidator,
  updateEventValidator,
  eventIdParamValidator,
} = require("../middleware/validators");

const router = express.Router();

// =========================
// Public Routes
// =========================

router.get("/", getEvents);

router.get("/:id", eventIdParamValidator, validate, getEventById);

// =========================
// Admin Routes
// Auth first, then validation:
// a request without a token must fail with 401.
// =========================

// POST /api/events
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createEventValidator,
  validate,
  createEvent
);

// PATCH /api/events/:id
router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateEventValidator,
  validate,
  updateEvent
);

// DELETE /api/events/:id
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  eventIdParamValidator,
  validate,
  deleteEvent
);

module.exports = router;
