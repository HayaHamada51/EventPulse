const Message = require("../models/Message");
const Event = require("../models/Event");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Get messages for an event
// GET /api/messages/event/:eventId
// =========================

const getEventMessages = asyncHandler(async (req, res, next) => {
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

// =========================
// Create message
// POST /api/messages/event/:eventId
// =========================

const createMessage = asyncHandler(async (req, res, next) => {
  const { eventId } = req.params;
  const { text } = req.body;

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

  // Broadcast to the event room
  const io = req.app.get("io");

  if (io) {
    io.to(eventId).emit("message", populatedMessage);
  }

  res.status(201).json({
    status: "success",
    message: "Message created successfully",
    data: populatedMessage,
  });
});

// =========================
// Delete message
// DELETE /api/messages/:id
// =========================

const deleteMessage = asyncHandler(async (req, res, next) => {
  const message = await Message.findById(req.params.id);

  if (!message) {
    return next(new AppError("Message not found", 404));
  }

  // Only the sender can delete their own message
  if (message.sender.toString() !== req.user.id) {
    return next(
      new AppError("You can only delete your own messages", 403)
    );
  }

  await message.deleteOne();

  res.status(200).json({
    status: "success",
    message: "Message deleted successfully",
  });
});

module.exports = {
  getEventMessages,
  createMessage,
  deleteMessage,
};
