const express = require("express");

const {
  createAnnouncement,
  getAnnouncements,
} = require("../controllers/announcementController");

const {
  requireAuth,
  requireRole,
} = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  announcementValidator,
} = require("../middleware/validators");

const router = express.Router();

// =========================
// Create Announcement
// Admin only
// =========================

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  announcementValidator,
  validate,
  createAnnouncement
);

// =========================
// Get Announcement History
// Public
// =========================

router.get(
  "/:eventId",
  getAnnouncements
);

module.exports = router;