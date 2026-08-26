const Registration = require("../models/Registration");
const Event = require("../models/Event");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Helper: keep the event registrations counter in sync
// =========================

const syncRegistrationsCount = async (eventId) => {
  const activeRegistrations = await Registration.countDocuments({
    event: eventId,
    status: "registered",
  });

  await Event.findByIdAndUpdate(eventId, {
    registrations: activeRegistrations,
  });

  return activeRegistrations;
};

// =========================
// Register for an event
// POST /api/registrations
// =========================

const registerForEvent = asyncHandler(async (req, res, next) => {
  const { eventId } = req.body;

  const event = await Event.findById(eventId);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  const existingRegistration = await Registration.findOne({
    attendee: req.user.id,
    event: eventId,
  });

  // Prevent double registration
  if (existingRegistration && existingRegistration.status === "registered") {
    return next(
      new AppError("You are already registered for this event", 409)
    );
  }

  // Capacity check
  const activeRegistrations = await Registration.countDocuments({
    event: eventId,
    status: "registered",
  });

  if (activeRegistrations >= event.capacity) {
    return next(
      new AppError(
        "This event is fully booked. No seats available.",
        400
      )
    );
  }

  let registration;
  let statusCode = 201;
  let message = "Registered for event successfully";

  if (existingRegistration) {
    // Previously cancelled registration: reactivate it
    existingRegistration.status = "registered";

    await existingRegistration.save();

    registration = existingRegistration;
    statusCode = 200;
    message = "Registration restored successfully";
  } else {
    registration = await Registration.create({
      attendee: req.user.id,
      event: eventId,
      status: "registered",
    });
  }

  await syncRegistrationsCount(eventId);

  const populatedRegistration = await Registration.findById(registration._id)
    .populate("attendee", "name email role")
    .populate({
      path: "event",
      populate: { path: "category" },
    });

  res.status(statusCode).json({
    status: "success",
    message,
    data: populatedRegistration,
  });
});

// =========================
// Get my registrations
// GET /api/registrations/my
// =========================

const getMyRegistrations = asyncHandler(async (req, res, next) => {
  const registrations = await Registration.find({
    attendee: req.user.id,
  })
    .populate({
      path: "event",
      populate: { path: "category" },
    })
    .populate("attendee", "name email role")
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: "success",
    total: registrations.length,
    data: registrations,
  });
});

// =========================
// Cancel registration
// DELETE /api/registrations/:id
// Only the owner can cancel their own registration
// =========================

const cancelRegistration = asyncHandler(async (req, res, next) => {
  const registration = await Registration.findOne({
    _id: req.params.id,
    attendee: req.user.id,
  });

  if (!registration) {
    return next(new AppError("Registration not found", 404));
  }

  const eventId = registration.event;

  registration.status = "cancelled";
  await registration.save();

  await syncRegistrationsCount(eventId);

  res.status(200).json({
    status: "success",
    message: "Registration cancelled successfully",
  });
});

module.exports = {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
};
