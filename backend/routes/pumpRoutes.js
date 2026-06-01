const express = require('express');
const router = express.Router();
const { getMyPump, updateMyPump, getPumpStats, getJoinLink, updateSubscription } = require('../controllers/pumpController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/me', requireRoles('owner', 'staff', 'customer', 'superadmin'), getMyPump);
router.put('/me', requireRoles('owner', 'superadmin'), updateMyPump);
router.get('/stats', requireRoles('owner', 'staff', 'superadmin'), checkSubscription, getPumpStats);
router.get('/join-link', requireRoles('owner', 'superadmin'), getJoinLink);
router.put('/subscription', requireRoles('owner'), updateSubscription);

module.exports = router;
