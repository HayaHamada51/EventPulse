const express = require("express");

const {
  getEventMessages,
  createMessage,
  deleteMessage,
} = require("../controllers/messageController");

const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// =========================
// Event Messages
// =========================

// Get all messages for an event
router.get(
  "/event/:eventId",
  requireAuth,
  getEventMessages
);

// Send a message to an event
router.post(
  "/event/:eventId",
  requireAuth,
  createMessage
);

// Delete own message
router.delete(
  "/:id",
  requireAuth,
  deleteMessage
);

module.exports = router;