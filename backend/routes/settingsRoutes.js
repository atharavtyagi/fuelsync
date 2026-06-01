const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.route('/')
    .get(requireRoles('owner', 'staff', 'customer'), getSettings)
    .put(requireRoles('owner'), updateSettings);

module.exports = router;
