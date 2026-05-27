const express = require('express');
const router = express.Router();
const {
    getPlatformStats,
    getAllPumps,
    getPumpById,
    suspendPump,
    activatePump,
    updateSubscription,
    getAllUsers
} = require('../controllers/superAdminController');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

// All super admin routes require authentication + superadmin role
router.use(protect, superAdminOnly);

router.get('/stats', getPlatformStats);
router.get('/pumps', getAllPumps);
router.get('/pumps/:id', getPumpById);
router.put('/pumps/:id/suspend', suspendPump);
router.put('/pumps/:id/activate', activatePump);
router.put('/pumps/:id/subscription', updateSubscription);
router.get('/users', getAllUsers);

module.exports = router;
