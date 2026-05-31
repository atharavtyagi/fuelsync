const express = require('express');
const router = express.Router();
const {
    submitPlatformFeedback,
    getAllPlatformFeedback,
    markPlatformFeedbackRead,
    markAllPlatformFeedbackRead,
    deletePlatformFeedback,
    getMyTickets,
    getTicketById,
    addTicketComment
} = require('../controllers/platformFeedbackController');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

// ── Any logged-in user can submit feedback / tickets ──────────────────
router.post('/', protect, submitPlatformFeedback);

// ── Support Tickets for logged-in users ───────────────────────────────
router.get('/my-tickets', protect, getMyTickets);
router.get('/:id', protect, getTicketById);
router.post('/:id/comments', protect, addTicketComment);

// ── Super admin only management ─────────────────────────────────────────
router.get('/',                protect, superAdminOnly, getAllPlatformFeedback);
router.put('/read-all',        protect, superAdminOnly, markAllPlatformFeedbackRead);
router.put('/:id/read',        protect, superAdminOnly, markPlatformFeedbackRead);
router.put('/:id/resolve',     protect, superAdminOnly, markPlatformFeedbackRead);
router.delete('/:id',          protect, superAdminOnly, deletePlatformFeedback);

module.exports = router;
