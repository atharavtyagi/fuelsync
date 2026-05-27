const express = require('express');
const router = express.Router();
const { getPrices, updatePrice } = require('../controllers/priceController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.get('/', getPrices);
router.post('/', requireRoles('owner', 'staff'), updatePrice);

module.exports = router;
