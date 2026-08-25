const express = require("express");

const {
  createAnnouncement,
  getAnnouncements,
} = require("../controllers/announcementController");

const {
  requireAuth,
  requireRole,
} = require("../middleware/authMiddleware");

const router = express.Router();

// =========================
// Create Announcement
// Admin only
// =========================

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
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