const mongoose = require("mongoose");

const Message = require("../models/Message");
const Event = require("../models/Event");

// =========================
// Create Announcement
// POST /api/announcements
// Admin only
// =========================

const createAnnouncement = async (req, res) => {
  try {
    const { eventId, text } = req.body;

    // Validate event ID
    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Valid eventId is required",
      });
    }

    // Validate text
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Announcement text is required",
      });
    }

    // Check if event exists
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Save announcement
    const message = await Message.create({
      event: eventId,
      sender: req.user.id,
      text: text.trim(),
    });

    // Populate sender before broadcasting
    const populatedMessage = await Message.findById(
      message._id
    ).populate("sender", "name email role");

    // Get Socket.io instance
    const io = req.app.get("io");

    // Broadcast announcement only to this event room
    io.to(eventId).emit(
      "announcement",
      populatedMessage
    );

    return res.status(201).json({
      success: true,
      message: "Announcement created successfully",
      data: populatedMessage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create announcement",
      error: error.message,
    });
  }
};

// =========================
// Get Announcement History
// GET /api/announcements/:eventId
// Public
// =========================

const getAnnouncements = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Validate event ID
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    // Check if event exists
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Get messages from oldest to newest
    const messages = await Message.find({
      event: eventId,
    })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch announcements",
      error: error.message,
    });
  }
};

module.exports = {
  createAnnouncement,
  getAnnouncements,
};