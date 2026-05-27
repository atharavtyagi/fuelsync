const express = require('express');
const router = express.Router();
const {
    requestRedemption, getRedemptions, updateRedemptionStatus,
    getUserRedemptions, getAvailableRedemptions
} = require('../controllers/rewardController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.post('/redeem', requestRedemption);
router.get('/', requireRoles('owner', 'staff'), getRedemptions);
router.put('/:id', requireRoles('owner', 'staff'), updateRedemptionStatus);
router.get('/user/:userId', getUserRedemptions);
router.get('/available/:userId', getAvailableRedemptions);

module.exports = router;
