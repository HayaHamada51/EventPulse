const Message = require("../models/Message");
const Event = require("../models/Event");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Create Announcement
// POST /api/announcements (admin only)
// Persisted in the Message model + broadcast to the event room only
// =========================

const createAnnouncement = asyncHandler(async (req, res, next) => {
  const { eventId, text } = req.body;

  const event = await Event.findById(eventId);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  const message = await Message.create({
    event: eventId,
    sender: req.user.id,
    text,
  });

  const populatedMessage = await Message.findById(message._id).populate(
    "sender",
    "name email role"
  );

  // Broadcast only to the room of this event
  const io = req.app.get("io");

  if (io) {
    io.to(eventId).emit("announcement", populatedMessage);
  }

  res.status(201).json({
    status: "success",
    message: "Announcement created successfully",
    data: populatedMessage,
  });
});

// =========================
// Get Announcement History
// GET /api/announcements/:eventId (public)
// Lets late joiners read previous announcements
// =========================

const getAnnouncements = asyncHandler(async (req, res, next) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  const messages = await Message.find({ event: eventId })
    .populate("sender", "name email role")
    .sort({ createdAt: 1 });

  res.status(200).json({
    status: "success",
    total: messages.length,
    data: messages,
  });
});

module.exports = {
  createAnnouncement,
  getAnnouncements,
};
