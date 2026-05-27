const express = require('express');
const router = express.Router();
const { createFeedback, getAllFeedback, deleteFeedback, markFeedbackRead } = require('../controllers/feedbackController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.route('/')
    .post(createFeedback)
    .get(requireRoles('owner', 'staff'), getAllFeedback);

router.route('/:id')
    .delete(requireRoles('owner'), deleteFeedback);

router.put('/:id/read', requireRoles('owner', 'staff'), markFeedbackRead);

module.exports = router;
