const express = require('express');
const router = express.Router();
const { getAllCustomers } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/customers', protect, admin, getAllCustomers);

module.exports = router;
