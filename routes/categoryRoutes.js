const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");

const {
  requireAuth,
  requireRole
} = require("../middleware/authMiddleware");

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
  createCategory
);

router.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateCategory
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  deleteCategory
);

module.exports = router;