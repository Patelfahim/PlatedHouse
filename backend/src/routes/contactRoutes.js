const express = require('express');
const { body } = require('express-validator');
const {
  submitContactMessage,
  getContactMessages,
  subscribeNewsletter,
} = require('../controllers/contactController');
const { protect, admin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/contact',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('A valid email is required.'),
    body('message').trim().notEmpty().withMessage('Message cannot be empty.'),
  ],
  validate,
  submitContactMessage
);
router.get('/contact', protect, admin, getContactMessages);

router.post(
  '/newsletter',
  [body('email').isEmail().withMessage('A valid email is required.')],
  validate,
  subscribeNewsletter
);

module.exports = router;
