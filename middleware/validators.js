const { body, param } = require("express-validator");

// =========================
// Auth Validators
// =========================

const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const loginValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];

// =========================
// Event Validators
// =========================

const createEventValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required"),

  body("category")
    .isMongoId()
    .withMessage("Category must be a valid MongoId"),

  body("date")
    .isISO8601()
    .withMessage("Date must be a valid date"),

  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required"),

  body("venue")
    .trim()
    .notEmpty()
    .withMessage("Venue is required"),

  body("capacity")
    .isInt({ min: 1 })
    .withMessage("Capacity must be a positive integer"),
];

const updateEventValidator = [
  param("id")
    .isMongoId()
    .withMessage("Event ID must be a valid MongoId"),

  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty"),

  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty"),

  body("category")
    .optional()
    .isMongoId()
    .withMessage("Category must be a valid MongoId"),

  body("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be a valid date"),

  body("city")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("City cannot be empty"),

  body("venue")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Venue cannot be empty"),

  body("capacity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Capacity must be a positive integer"),
];

const eventIdParamValidator = [
  param("id")
    .isMongoId()
    .withMessage("Event ID must be a valid MongoId"),
];

// =========================
// Category Validators
// =========================

const createCategoryValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required"),

  body("description")
    .optional()
    .trim(),
];

const updateCategoryValidator = [
  param("id")
    .isMongoId()
    .withMessage("Category ID must be a valid MongoId"),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty"),

  body("description")
    .optional()
    .trim(),
];

const categoryIdParamValidator = [
  param("id")
    .isMongoId()
    .withMessage("Category ID must be a valid MongoId"),
];

// =========================
// Registration Validators
// =========================

const registrationValidator = [
  body("eventId")
    .isMongoId()
    .withMessage("Event ID must be a valid MongoId"),
];

const registrationIdParamValidator = [
  param("id")
    .isMongoId()
    .withMessage("Registration ID must be a valid MongoId"),
];

// =========================
// Message Validators
// =========================

const createMessageValidator = [
  param("eventId")
    .isMongoId()
    .withMessage("Event ID must be a valid MongoId"),

  body("text")
    .trim()
    .notEmpty()
    .withMessage("Message text is required"),
];

const eventIdParamOnlyValidator = [
  param("eventId")
    .isMongoId()
    .withMessage("Event ID must be a valid MongoId"),
];

const messageIdParamValidator = [
  param("id")
    .isMongoId()
    .withMessage("Message ID must be a valid MongoId"),
];

// =========================
// Announcement Validators
// =========================

const createAnnouncementValidator = [
  body("eventId")
    .isMongoId()
    .withMessage("Valid eventId is required"),

  body("text")
    .trim()
    .notEmpty()
    .withMessage("Announcement text is required"),
];

module.exports = {
  registerValidator,
  loginValidator,
  createEventValidator,
  updateEventValidator,
  eventIdParamValidator,
  createCategoryValidator,
  updateCategoryValidator,
  categoryIdParamValidator,
  registrationValidator,
  registrationIdParamValidator,
  createMessageValidator,
  eventIdParamOnlyValidator,
  messageIdParamValidator,
  createAnnouncementValidator,
};
