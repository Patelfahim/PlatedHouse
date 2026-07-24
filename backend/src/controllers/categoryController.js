const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort('order name').populate('productCount');
  res.status(200).json({ success: true, categories });
});

// @desc    Get a single category by slug
// @route   GET /api/categories/:slug
// @access  Public
const getCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) return next(new AppError('Category not found.', 404));
  res.status(200).json({ success: true, category });
});

// @desc    Create category (admin)
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

// @desc    Update category (admin)
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found.', 404));

  Object.assign(category, req.body);
  await category.save();
  res.status(200).json({ success: true, category });
});

// @desc    Delete category (admin)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found.', 404));

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    return next(
      new AppError(
        `Cannot delete this category - ${productCount} product(s) are assigned to it. Reassign them first.`,
        400
      )
    );
  }

  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted successfully.' });
});

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
