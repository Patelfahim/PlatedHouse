const express = require('express');
const { body } = require('express-validator');
const {
  getProductQA,
  askQuestion,
  answerQuestion,
  deleteQuestion,
  getAllQA,
} = require('../controllers/qaController');
const { protect, admin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Admin: view all Q&As
router.get('/admin/all', protect, admin, getAllQA);
router.delete('/:id', protect, admin, deleteQuestion);
router.post(
  '/:id/answer',
  protect,
  [body('answer').trim().notEmpty().withMessage('Answer cannot be empty.')],
  validate,
  answerQuestion
);

// Per-product (also mounted in productRoutes)
router.get('/product/:productId', getProductQA);
router.post(
  '/product/:productId',
  protect,
  [body('question').trim().notEmpty().withMessage('Question cannot be empty.')],
  validate,
  askQuestion
);

module.exports = router;
