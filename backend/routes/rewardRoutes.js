const express = require('express');
const router = express.Router();
const { requestRedemption, getRedemptions, updateRedemptionStatus, getUserRedemptions } = require('../controllers/rewardController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/redeem', protect, requestRedemption);
router.get('/', protect, admin, getRedemptions);
router.put('/:id', protect, admin, updateRedemptionStatus);
router.get('/user/:userId', protect, getUserRedemptions);

module.exports = router;
