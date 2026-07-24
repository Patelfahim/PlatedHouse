const express = require('express');
const { body } = require('express-validator');
const {
  submitRequest,
  getMyRequests,
  getRequest,
  getAllRequests,
  sendQuote,
  respondToQuote,
  updateStatus,
} = require('../controllers/bespokeController');
const { protect, admin, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const reqValidation = [
  body('pieceType').notEmpty().withMessage('Piece type is required.'),
  body('description').trim().notEmpty().withMessage('Please describe what you have in mind.'),
];

router.post('/', optionalAuth, reqValidation, validate, submitRequest);
router.get('/my-requests', protect, getMyRequests);
router.get('/', protect, admin, getAllRequests);
router.get('/:id', protect, getRequest);
router.put('/:id/quote', protect, admin, sendQuote);
router.put('/:id/respond', protect, respondToQuote);
router.put('/:id/status', protect, admin, updateStatus);

module.exports = router;
