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
} = require("../middleware/validators");

const router = express.Router();

// =========================
// Public Routes
// =========================

router.get("/", getEvents);

router.get("/:id", getEventById);

// =========================
// Admin Routes
// =========================

// POST /api/events
router.post(
  "/",
  createEventValidator,
  validate,
  requireAuth,
  requireRole("admin"),
  createEvent
);

// PATCH /api/events/:id
router.patch(
  "/:id",
  updateEventValidator,
  validate,
  requireAuth,
  requireRole("admin"),
  updateEvent
);

// DELETE /api/events/:id
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  deleteEvent
);

module.exports = router;