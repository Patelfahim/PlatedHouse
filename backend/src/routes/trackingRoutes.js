const express = require('express');
const { updateTracking, getCouriers } = require('../controllers/trackingController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.get('/couriers', protect, admin, getCouriers);
router.put('/:id/tracking', protect, admin, updateTracking);

module.exports = router;
