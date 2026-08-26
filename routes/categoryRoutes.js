const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  requireAuth,
  requireRole,
} = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const {
  createCategoryValidator,
  updateCategoryValidator,
} = require("../middleware/validators");

const router = express.Router();

// =========================
// Public Routes
// =========================

router.get("/", getCategories);

router.get("/:id", getCategoryById);

// =========================
// Admin-only Routes
// =========================

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createCategoryValidator,
  validate,
  createCategory
);

router.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateCategoryValidator,
  validate,
  updateCategory
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  deleteCategory
);

module.exports = router;