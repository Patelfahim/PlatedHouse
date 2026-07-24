const asyncHandler = require('express-async-handler');
const { ContactMessage, Newsletter } = require('../models/Contact');

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const entry = await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Our team will respond within 24 hours.',
    entry,
  });
});

// @desc    Get all contact messages (admin)
// @route   GET /api/contact
// @access  Private/Admin
const getContactMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort('-createdAt');
  res.status(200).json({ success: true, messages });
});

// @desc    Subscribe to newsletter
// @route   POST /api/newsletter
// @access  Public
const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const existing = await Newsletter.findOne({ email });
  if (existing) {
    return res.status(200).json({ success: true, message: "You're already subscribed!" });
  }
  await Newsletter.create({ email });
  res.status(201).json({ success: true, message: 'Welcome to the circle! You are now subscribed.' });
});

module.exports = { submitContactMessage, getContactMessages, subscribeNewsletter };
