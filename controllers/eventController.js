const mongoose = require("mongoose");

const Event = require("../models/Event");
const Category = require("../models/Category");

const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Get all events
// Filtering + Pagination + Sorting + Search
// =========================

const getEvents = asyncHandler(async (req, res) => {
  const {
    category,
    city,
    startDate,
    endDate,
    page,
    limit,
    sortBy,
    order,
    search,
  } = req.query;

  // =========================
  // Build filter
  // =========================

  const filter = {};

  // Filter by category
  if (category) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      throw new AppError("Invalid category ID", 400);
    }

    filter.category = category;
  }

  // Filter by city
  if (city) {
    filter.city = city;
  }

  // Filter by date range
  if (startDate || endDate) {
    filter.date = {};

    if (startDate) {
      const start = new Date(startDate);

      if (isNaN(start.getTime())) {
        throw new AppError("Invalid startDate", 400);
      }

      filter.date.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (isNaN(end.getTime())) {
        throw new AppError("Invalid endDate", 400);
      }

      filter.date.$lte = end;
    }
  }

  // =========================
  // Text search
  // =========================

  if (search) {
    filter.$or = [
      {
        title: {
          $regex: search,
          $options: "i",
        },
      },
      {
        description: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  // =========================
  // Pagination
  // =========================

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.max(parseInt(limit) || 10, 1);

  const skip = (pageNum - 1) * limitNum;

  // =========================
  // Safe sorting
  // =========================

  const allowedSortFields = ["date", "registrations"];

  const sortField = allowedSortFields.includes(sortBy)
    ? sortBy
    : "date";

  const sortDirection = order === "desc" ? -1 : 1;

  const sort = {
    [sortField]: sortDirection,
  };

  // =========================
  // Get data + total
  // =========================

  const [data, total] = await Promise.all([
    Event.find(filter)
      .populate("category")
      .populate("organizer", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limitNum),

    Event.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  // =========================
  // Response
  // =========================

  return res.status(200).json({
    status: "success",
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
    data,
  });
});

// =========================
// Get single event
// =========================

const getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await Event.findById(id)
    .populate("category")
    .populate("organizer", "name email");

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return res.status(200).json({
    status: "success",
    data: event,
  });
});

// =========================
// Create event
// =========================

const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    capacity,
    date,
    city,
    venue,
    category,
  } = req.body;

  // =========================
  // Validate category
  // =========================

  if (!mongoose.Types.ObjectId.isValid(category)) {
    throw new AppError("Invalid category ID", 400);
  }

  const categoryExists = await Category.findById(category);

  if (!categoryExists) {
    throw new AppError("Category not found", 404);
  }

  // =========================
  // Create event
  // =========================

  const event = await Event.create({
    title,
    description,
    capacity,
    date,
    city,
    venue,
    category,
    organizer: req.user.id,
    registrations: 0,
  });

  // Populate related data
  const populatedEvent = await Event.findById(event._id)
    .populate("category")
    .populate("organizer", "name email");

  return res.status(201).json({
    status: "success",
    data: populatedEvent,
  });
});

// =========================
// Update event
// =========================

const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await Event.findById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  const {
    title,
    description,
    capacity,
    date,
    city,
    venue,
    category,
  } = req.body;

  // =========================
  // Update provided fields only
  // =========================

  if (title !== undefined) {
    event.title = title;
  }

  if (description !== undefined) {
    event.description = description;
  }

  if (capacity !== undefined) {
    event.capacity = capacity;
  }

  if (date !== undefined) {
    event.date = date;
  }

  if (city !== undefined) {
    event.city = city;
  }

  if (venue !== undefined) {
    event.venue = venue;
  }

  // =========================
  // Update category
  // =========================

  if (category !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      throw new AppError("Invalid category ID", 400);
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      throw new AppError("Category not found", 404);
    }

    event.category = category;
  }

  await event.save();

  // Populate related data
  const updatedEvent = await Event.findById(event._id)
    .populate("category")
    .populate("organizer", "name email");

  return res.status(200).json({
    status: "success",
    data: updatedEvent,
  });
});

// =========================
// Delete event
// =========================

const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await Event.findById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  await event.deleteOne();

  return res.status(200).json({
    status: "success",
    message: "Event deleted successfully",
  });
});

// =========================
// Export controllers
// =========================

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};