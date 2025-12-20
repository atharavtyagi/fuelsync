const express = require('express');
const router = express.Router();
const {
    addTransaction,
    getUserTransactions,
    getAllTransactions,
    getAnalytics,
    updateTransaction,
    deleteTransaction
} = require('../controllers/transactionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, addTransaction)
    .get(protect, admin, getAllTransactions);

router.get('/analytics', protect, admin, getAnalytics);

// Specific routes first
router.get('/user/:userId', protect, getUserTransactions);

// Generic ID routes last
router.route('/:id')
    .put(protect, admin, updateTransaction)
    .delete(protect, admin, deleteTransaction);

module.exports = router;
