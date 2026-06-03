const express = require('express');
const router = express.Router();
const {
    registerPump,
    registerCustomer,
    registerStaff,
    loginUser,
    logoutUser,
    getPumpBySlug,
    forgotPassword,
    resetPassword
} = require('../controllers/authController');
const { protect, requireRoles } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', loginUser);
router.post('/register-pump', registerPump);
router.post('/register-customer', registerCustomer);
router.get('/pump-info/:slug', getPumpBySlug);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);

// Protected routes (owner/superadmin registers staff)
router.post('/register-staff', protect, requireRoles('owner', 'superadmin'), registerStaff);
router.post('/logout', protect, logoutUser);

module.exports = router;
