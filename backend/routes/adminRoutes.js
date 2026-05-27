const express = require('express');
const router = express.Router();
const { getCustomers } = require('../controllers/adminController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.get('/customers', requireRoles('owner', 'staff'), getCustomers);

module.exports = router;
