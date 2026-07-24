const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getFeaturedProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  autocompleteSearch,
  getFlashSales,
  setFlashSale,
} = require('../controllers/productController');
const {
  getProductReviews,
  createReview,
} = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
  body('category').notEmpty().withMessage('Category is required.'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
];

// Public - specific routes first to avoid clashing with the dynamic :identifier route
router.get('/featured', getFeaturedProducts);
router.get('/autocomplete', autocompleteSearch);
router.get('/flash-sales', getFlashSales);
router.get('/admin/all', protect, admin, getAdminProducts);

router.get('/', getProducts);
router.post('/', protect, admin, productValidation, validate, createProduct);

router.get('/:identifier', getProduct);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);
router.put('/:id/flash-sale', protect, admin, setFlashSale);

// Nested reviews
router.get('/:productId/reviews', getProductReviews);
router.post(
  '/:productId/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().notEmpty().withMessage('Please write a comment.'),
  ],
  validate,
  createReview
);

module.exports = router;

// Q&A nested under products
const { getProductQA, askQuestion } = require('../controllers/qaController');
router.get('/:productId/qa', getProductQA);
router.post(
  '/:productId/qa',
  protect,
  require('express-validator').body('question').trim().notEmpty().withMessage('Question cannot be empty.'),
  require('../middleware/validate'),
  askQuestion
);
