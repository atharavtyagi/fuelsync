const express = require('express');
const router = express.Router();
const {
    submitPlatformFeedback,
    getAllPlatformFeedback,
    markPlatformFeedbackRead,
    markAllPlatformFeedbackRead,
    deletePlatformFeedback
} = require('../controllers/platformFeedbackController');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

// ── Any logged-in user can submit ─────────────────────────────
router.post('/', protect, submitPlatformFeedback);

// ── Super admin only ──────────────────────────────────────────
router.get('/',                protect, superAdminOnly, getAllPlatformFeedback);
router.put('/read-all',        protect, superAdminOnly, markAllPlatformFeedbackRead);
router.put('/:id/read',        protect, superAdminOnly, markPlatformFeedbackRead);
router.delete('/:id',          protect, superAdminOnly, deletePlatformFeedback);

module.exports = router;
