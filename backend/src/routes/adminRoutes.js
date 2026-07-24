const express = require('express');
const { getDashboardStats } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', protect, admin, getDashboardStats);

module.exports = router;

// Feature 8 - Email blast
const { sendEmailBlast, getBlastStats } = require('../controllers/emailBlastController');
router.get('/email-blast/stats', protect, admin, getBlastStats);
router.post('/email-blast', protect, admin, sendEmailBlast);

// Feature 9 - Advanced analytics
const { getAnalytics } = require('../controllers/analyticsController');
router.get('/analytics', protect, admin, getAnalytics);
