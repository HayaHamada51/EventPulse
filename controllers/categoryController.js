const Category = require("../models/Category");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// =========================
// Get all categories
// GET /api/categories
// =========================

const getCategories = asyncHandler(async (req, res, next) => {
  const categories = await Category.find().sort({ name: 1 });

  res.status(200).json({
    status: "success",
    total: categories.length,
    data: categories,
  });
});

// =========================
// Get category by ID
// GET /api/categories/:id
// =========================

const getCategoryById = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: category,
  });
});

// =========================
// Create category
// POST /api/categories
// =========================

const createCategory = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;

  const existingCategory = await Category.findOne({ name });

  if (existingCategory) {
    return next(new AppError("Category already exists", 409));
  }

  const category = await Category.create({
    name,
    description: description || "",
  });

  res.status(201).json({
    status: "success",
    message: "Category created successfully",
    data: category,
  });
});

// =========================
// Update category
// PATCH /api/categories/:id
// =========================

const updateCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  const { name, description } = req.body;

  if (name !== undefined) {
    const duplicateCategory = await Category.findOne({
      name,
      _id: { $ne: category._id },
    });

    if (duplicateCategory) {
      return next(new AppError("Category already exists", 409));
    }

    category.name = name;
  }

  if (description !== undefined) {
    category.description = description;
  }

  await category.save();

  res.status(200).json({
    status: "success",
    message: "Category updated successfully",
    data: category,
  });
});

// =========================
// Delete category
// DELETE /api/categories/:id
// =========================

const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  await category.deleteOne();

  res.status(200).json({
    status: "success",
    message: "Category deleted successfully",
  });
});

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
