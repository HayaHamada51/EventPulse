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

  body("category")
    .isMongoId()
    .withMessage("Category must be a valid MongoId"),

  body("date")
    .isISO8601()
    .withMessage("Date must be a valid date"),

  body("capacity")
    .isFloat({ gt: 0 })
    .withMessage("Capacity must be a positive number"),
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

  body("category")
    .optional()
    .isMongoId()
    .withMessage("Category must be a valid MongoId"),

  body("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be a valid date"),

  body("capacity")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Capacity must be a positive number"),
];

// =========================
// Registration Validators
// =========================

const registrationValidator = [
  body("eventId")
    .isMongoId()
    .withMessage("Event ID must be a valid MongoId"),
];

module.exports = {
  registerValidator,
  loginValidator,
  createEventValidator,
  updateEventValidator,
  registrationValidator,
};