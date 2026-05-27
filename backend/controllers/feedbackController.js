const Feedback = require('../models/Feedback');
const User = require('../models/User');
const notify = require('../utils/notifyUser');

// ─── CREATE FEEDBACK ────────────────────────────────────────────────────────────
// @route   POST /api/feedback
const createFeedback = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const { rating, category, comment } = req.body;
        const feedback = await Feedback.create({
            pumpId,
            user: req.user._id,
            rating,
            category,
            comment
        });
        res.status(201).json(feedback);

        // Notify owner about new feedback
        setImmediate(async () => {
            try {
                const owner = await User.findOne({ pumpId, role: 'owner' });
                if (owner) {
                    const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
                    await notify({
                        pumpId,
                        userId: owner._id,
                        title: 'New Customer Feedback',
                        message: `${stars} ${category ? `[${category}] ` : ''}${comment ? comment.slice(0, 80) : 'A customer left feedback.'}`,
                        type: rating >= 4 ? 'success' : rating <= 2 ? 'warning' : 'info',
                        category: 'feedback',
                        link: '/feedback'
                    });
                }
            } catch { /**/ }
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// ─── GET ALL FEEDBACK (Admin/Owner) ───────────────────────────────────────────
// @route   GET /api/feedback
const getAllFeedback = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const feedback = await Feedback.find({ pumpId })
            .populate('user', 'name email')
            .sort({ createdAt: -1 });
        res.json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE FEEDBACK ────────────────────────────────────────────────────────────
// @route   DELETE /api/feedback/:id
const deleteFeedback = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const feedback = await Feedback.findOne({ _id: req.params.id, pumpId });
        if (!feedback) {
            return res.status(404).json({ message: 'Feedback not found' });
        }
        await feedback.deleteOne();
        res.json({ message: 'Feedback removed' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// ─── MARK FEEDBACK AS READ ─────────────────────────────────────────────────────
// @route   PUT /api/feedback/:id/read
const markFeedbackRead = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const feedback = await Feedback.findOneAndUpdate(
            { _id: req.params.id, pumpId },
            { isRead: true },
            { new: true }
        );
        if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
        res.json(feedback);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { createFeedback, getAllFeedback, deleteFeedback, markFeedbackRead };
