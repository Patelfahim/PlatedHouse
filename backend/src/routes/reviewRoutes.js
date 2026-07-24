const express = require('express');
const { body } = require('express-validator');
const { updateReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.put(
  '/:id',
  protect,
  [
    body('rating').optional().isInt({ min: 1, max: 5 }),
    body('comment').optional().trim().notEmpty(),
  ],
  validate,
  updateReview
);
router.delete('/:id', protect, deleteReview);

module.exports = router;
