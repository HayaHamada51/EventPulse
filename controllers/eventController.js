const mongoose = require("mongoose");

const Event = require("../models/Event");
const Category = require("../models/Category");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Get all events
// Filtering + Pagination + Sorting + Search
// GET /api/events
// =========================

const getEvents = asyncHandler(async (req, res, next) => {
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
      return next(new AppError("Invalid category ID", 400));
    }

    filter.category = category;
  }

  // Filter by city (case-insensitive exact match)
  if (city) {
    filter.city = { $regex: `^${city}$`, $options: "i" };
  }

  // Filter by date range
  if (startDate || endDate) {
    filter.date = {};

    if (startDate) {
      const start = new Date(startDate);

      if (isNaN(start.getTime())) {
        return next(new AppError("Invalid startDate", 400));
      }

      filter.date.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (isNaN(end.getTime())) {
        return next(new AppError("Invalid endDate", 400));
      }

      filter.date.$lte = end;
    }
  }

  // =========================
  // Text search (title + description, case-insensitive)
  // =========================

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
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

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "date";

  const sortDirection = order === "desc" ? -1 : 1;

  const sort = { [sortField]: sortDirection };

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

  res.status(200).json({
    status: "success",
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
    data,
  });
});

// =========================
// Get single event
// GET /api/events/:id
// =========================

const getEventById = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id)
    .populate("category")
    .populate("organizer", "name email");

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: event,
  });
});

// =========================
// Create event
// POST /api/events (admin only)
// =========================

const createEvent = asyncHandler(async (req, res, next) => {
  const { title, description, capacity, date, city, venue, category } =
    req.body;

  const categoryExists = await Category.findById(category);

  if (!categoryExists) {
    return next(new AppError("Category not found", 404));
  }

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

  const populatedEvent = await Event.findById(event._id)
    .populate("category")
    .populate("organizer", "name email");

  res.status(201).json({
    status: "success",
    message: "Event created successfully",
    data: populatedEvent,
  });
});

// =========================
// Update event
// PATCH /api/events/:id (admin only)
// =========================

const updateEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  const { title, description, capacity, date, city, venue, category } =
    req.body;

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (capacity !== undefined) event.capacity = capacity;
  if (date !== undefined) event.date = date;
  if (city !== undefined) event.city = city;
  if (venue !== undefined) event.venue = venue;

  if (category !== undefined) {
    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return next(new AppError("Category not found", 404));
    }

    event.category = category;
  }

  await event.save();

  const updatedEvent = await Event.findById(event._id)
    .populate("category")
    .populate("organizer", "name email");

  res.status(200).json({
    status: "success",
    message: "Event updated successfully",
    data: updatedEvent,
  });
});

// =========================
// Delete event
// DELETE /api/events/:id (admin only)
// =========================

const deleteEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  await event.deleteOne();

  res.status(200).json({
    status: "success",
    message: "Event deleted successfully",
  });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
