const express = require('express');
const router = express.Router();
const {
    submitProfileChangeRequest,
    getMyProfileRequest,
    getPumpProfileRequests,
    approveProfileRequest,
    rejectProfileRequest
} = require('../controllers/profileChangeRequestController');
const { protect, requireRoles } = require('../middleware/authMiddleware');

// Customer routes
router.post('/',     protect, requireRoles('customer'), submitProfileChangeRequest);
router.get('/my',    protect, requireRoles('customer'), getMyProfileRequest);

// Owner / staff routes
router.get('/',                    protect, requireRoles('owner', 'staff'), getPumpProfileRequests);
router.put('/:id/approve',         protect, requireRoles('owner'),          approveProfileRequest);
router.put('/:id/reject',          protect, requireRoles('owner'),          rejectProfileRequest);

module.exports = router;
