const express = require('express');
const router = express.Router();
const { getPrices, updatePrice } = require('../controllers/priceController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getPrices);
router.post('/', protect, admin, updatePrice);

module.exports = router;
