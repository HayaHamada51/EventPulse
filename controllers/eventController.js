const mongoose = require("mongoose");

const Event = require("../models/Event");
const Category = require("../models/Category");

// =========================
// Get all events
// Filtering + Pagination + Sorting + Search
// =========================

const getEvents = async (req, res) => {
  try {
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
        return res.status(400).json({
          status: "fail",
          message: "Invalid category ID",
        });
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
          return res.status(400).json({
            status: "fail",
            message: "Invalid startDate",
          });
        }

        filter.date.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (isNaN(end.getTime())) {
          return res.status(400).json({
            status: "fail",
            message: "Invalid endDate",
          });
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
  } catch (error) {
    return res.status(500).json({
      status: "fail",
      message: "Failed to fetch events",
      error: error.message,
    });
  }
};

// =========================
// Get single event
// =========================

const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id)
      .populate("category")
      .populate("organizer", "name email");

    if (!event) {
      return res.status(404).json({
        status: "fail",
        message: "Event not found",
      });
    }

    return res.status(200).json({
      status: "success",
      data: event,
    });
  } catch (error) {
    return res.status(500).json({
      status: "fail",
      message: "Failed to fetch event",
      error: error.message,
    });
  }
};

// =========================
// Create event
// =========================

const createEvent = async (req, res) => {
  try {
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
      return res.status(400).json({
        status: "fail",
        message: "Invalid category ID",
      });
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return res.status(404).json({
        status: "fail",
        message: "Category not found",
      });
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
  } catch (error) {
    return res.status(400).json({
      status: "fail",
      message: "Failed to create event",
      error: error.message,
    });
  }
};

// =========================
// Update event
// =========================

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        status: "fail",
        message: "Event not found",
      });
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
        return res.status(400).json({
          status: "fail",
          message: "Invalid category ID",
        });
      }

      const categoryExists = await Category.findById(category);

      if (!categoryExists) {
        return res.status(404).json({
          status: "fail",
          message: "Category not found",
        });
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
  } catch (error) {
    return res.status(400).json({
      status: "fail",
      message: "Failed to update event",
      error: error.message,
    });
  }
};

// =========================
// Delete event
// =========================

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        status: "fail",
        message: "Event not found",
      });
    }

    await event.deleteOne();

    return res.status(200).json({
      status: "success",
      message: "Event deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      status: "fail",
      message: "Failed to delete event",
      error: error.message,
    });
  }
};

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