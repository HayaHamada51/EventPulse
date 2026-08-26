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
  createAnnouncementValidator,
  eventIdParamOnlyValidator,
} = require("../middleware/validators");

const router = express.Router();

// =========================
// Create Announcement (admin only)
// =========================

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createAnnouncementValidator,
  validate,
  createAnnouncement
);

// =========================
// Get Announcement History (public)
// =========================

router.get(
  "/:eventId",
  eventIdParamOnlyValidator,
  validate,
  getAnnouncements
);

module.exports = router;
