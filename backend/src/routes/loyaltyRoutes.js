const express = require('express');
const { getBalance, calculateRedeem, adminAdjust } = require('../controllers/loyaltyController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.get('/balance', protect, getBalance);
router.post('/redeem', protect, calculateRedeem);
router.put('/admin/:userId', protect, admin, adminAdjust);

module.exports = router;
