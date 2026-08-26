const express = require("express");

const {
  getEventMessages,
  createMessage,
  deleteMessage,
} = require("../controllers/messageController");

const { requireAuth } = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  createMessageValidator,
  eventIdParamOnlyValidator,
  messageIdParamValidator,
} = require("../middleware/validators");

const router = express.Router();

// Get all messages for an event
router.get(
  "/event/:eventId",
  requireAuth,
  eventIdParamOnlyValidator,
  validate,
  getEventMessages
);

// Send a message to an event
router.post(
  "/event/:eventId",
  requireAuth,
  createMessageValidator,
  validate,
  createMessage
);

// Delete own message
router.delete(
  "/:id",
  requireAuth,
  messageIdParamValidator,
  validate,
  deleteMessage
);

module.exports = router;
