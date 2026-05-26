const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile, getPumpCustomers, getPumpStaff, deleteUser, toggleUserActive } = require('../controllers/userController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/profile')
    .get(getUserProfile)
    .put(updateUserProfile);

router.get('/customers', requireRoles('owner', 'staff'), checkSubscription, getPumpCustomers);
router.get('/staff', requireRoles('owner'), checkSubscription, getPumpStaff);

router.route('/:id')
    .delete(requireRoles('owner'), deleteUser);

router.put('/:id/toggle-active', requireRoles('owner'), toggleUserActive);

module.exports = router;
