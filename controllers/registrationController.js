const mongoose = require("mongoose");

const Registration = require("../models/Registration");
const Event = require("../models/Event");

// =========================
// Register for an event
// =========================

const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.body;

    // Check eventId exists
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "Event ID is required",
      });
    }

    // Validate eventId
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

    // Check if the user already has a registration
    const existingRegistration = await Registration.findOne({
      attendee: req.user.id,
      event: eventId,
    });

    // If already registered
    if (existingRegistration) {
      if (existingRegistration.status === "registered") {
        return res.status(409).json({
          success: false,
          message: "You are already registered for this event",
        });
      }

      // If previously cancelled, allow registration again
      const activeRegistrations = await Registration.countDocuments({
        event: eventId,
        status: "registered",
      });

      // Check event capacity
      if (activeRegistrations >= event.capacity) {
        return res.status(400).json({
          success: false,
          message: "Event is fully booked",
        });
      }

      // Restore registration
      existingRegistration.status = "registered";

      await existingRegistration.save();

      // Increase registrations count
      await Event.findByIdAndUpdate(eventId, {
        $inc: { registrations: 1 },
      });

      const updatedRegistration = await Registration.findById(
        existingRegistration._id
      )
        .populate("attendee", "name email role")
        .populate("event");

      return res.status(200).json({
        success: true,
        message: "Registration restored successfully",
        data: updatedRegistration,
      });
    }

    // Count active registrations
    const registrationsCount = await Registration.countDocuments({
      event: eventId,
      status: "registered",
    });

    // Check event capacity
    if (registrationsCount >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: "Event is fully booked",
      });
    }

    // Create new registration
    const registration = await Registration.create({
      attendee: req.user.id,
      event: eventId,
      status: "registered",
    });

    // Increase registrations count
    await Event.findByIdAndUpdate(eventId, {
      $inc: { registrations: 1 },
    });

    // Populate registration data
    const populatedRegistration = await Registration.findById(
      registration._id
    )
      .populate("attendee", "name email role")
      .populate("event");

    return res.status(201).json({
      success: true,
      message: "Registered for event successfully",
      data: populatedRegistration,
    });
  } catch (error) {
    // Handle duplicate registration
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You are already registered for this event",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to register for event",
      error: error.message,
    });
  }
};

// =========================
// Get my registrations
// =========================

const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({
      attendee: req.user.id,
    })
      .populate("event")
      .populate("attendee", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch registrations",
      error: error.message,
    });
  }
};

// =========================
// Cancel registration
// =========================

const cancelRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate registration ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration ID",
      });
    }

    // Find registration belonging to current user
    const registration = await Registration.findOne({
      _id: id,
      attendee: req.user.id,
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    // Delete registration
    await registration.deleteOne();

    // Decrease registrations count
    await Event.findByIdAndUpdate(registration.event, {
      $inc: { registrations: -1 },
    });

    return res.status(200).json({
      success: true,
      message: "Registration cancelled successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to cancel registration",
      error: error.message,
    });
  }
};

// =========================
// Export controllers
// =========================

module.exports = {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
};