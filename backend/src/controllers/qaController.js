const asyncHandler = require('express-async-handler');
const ProductQA = require('../models/ProductQA');
const AppError = require('../utils/AppError');

// @desc    Get all Q&As for a product
// @route   GET /api/products/:productId/qa
// @access  Public
const getProductQA = asyncHandler(async (req, res) => {
  const qas = await ProductQA.find({
    product: req.params.productId,
    isPublished: true,
  }).sort('-createdAt');
  res.status(200).json({ success: true, count: qas.length, qas });
});

// @desc    Ask a question on a product
// @route   POST /api/products/:productId/qa
// @access  Private
const askQuestion = asyncHandler(async (req, res) => {
  const { question } = req.body;
  if (!question?.trim()) {
    throw new AppError('Question cannot be empty.', 400);
  }
  const qa = await ProductQA.create({
    product: req.params.productId,
    user: req.user._id,
    name: req.user.name,
    question: question.trim(),
  });
  res.status(201).json({ success: true, qa });
});

// @desc    Answer a question (admin or any logged-in user)
// @route   POST /api/qa/:id/answer
// @access  Private
const answerQuestion = asyncHandler(async (req, res, next) => {
  const { answer } = req.body;
  if (!answer?.trim()) return next(new AppError('Answer cannot be empty.', 400));

  const qa = await ProductQA.findById(req.params.id);
  if (!qa) return next(new AppError('Question not found.', 404));

  qa.answers.push({
    user: req.user._id,
    name: req.user.name,
    isAdmin: req.user.role === 'admin',
    body: answer.trim(),
  });
  await qa.save();

  res.status(200).json({ success: true, qa });
});

// @desc    Admin toggles visibility or deletes a question
// @route   DELETE /api/qa/:id
// @access  Private/Admin
const deleteQuestion = asyncHandler(async (req, res, next) => {
  const qa = await ProductQA.findById(req.params.id);
  if (!qa) return next(new AppError('Question not found.', 404));
  await qa.deleteOne();
  res.status(200).json({ success: true, message: 'Question deleted.' });
});

// @desc    Get all Q&As across all products (admin panel)
// @route   GET /api/qa/admin/all
// @access  Private/Admin
const getAllQA = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = 20;
  const total = await ProductQA.countDocuments();
  const qas = await ProductQA.find()
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('product', 'name slug');
  res.status(200).json({ success: true, count: total, page, pages: Math.ceil(total / limit) || 1, qas });
});

module.exports = { getProductQA, askQuestion, answerQuestion, deleteQuestion, getAllQA };
