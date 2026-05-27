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
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.route('/')
    .post(requireRoles('owner', 'staff'), addTransaction)
    .get(requireRoles('owner', 'staff'), getAllTransactions);

router.get('/analytics', requireRoles('owner', 'staff'), getAnalytics);
router.get('/user/:userId', getUserTransactions);

router.route('/:id')
    .put(requireRoles('owner', 'staff'), updateTransaction)
    .delete(requireRoles('owner'), deleteTransaction);

module.exports = router;
