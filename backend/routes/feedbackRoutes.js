const express = require('express');
const router = express.Router();
const {
    createFeedback,
    getAllFeedback,
    deleteFeedback
} = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, createFeedback)
    .get(protect, admin, getAllFeedback);

router.route('/:id')
    .delete(protect, admin, deleteFeedback);

module.exports = router;
