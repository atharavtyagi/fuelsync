const PlatformFeedback = require('../models/PlatformFeedback');
const User = require('../models/User');
const notify = require('../utils/notifyUser');

// ─── SUBMIT PLATFORM FEEDBACK (any logged-in user) ────────────────────────────
// @route  POST /api/platform-feedback
const submitPlatformFeedback = async (req, res) => {
    try {
        const { rating, category, comment } = req.body;

        if (!rating || !comment) {
            return res.status(400).json({ message: 'Rating and comment are required' });
        }

        const feedback = await PlatformFeedback.create({
            userId:   req.user._id,
            pumpId:   req.user.pumpId || null,
            userRole: req.user.role,
            rating:   Number(rating),
            category: category || 'Other',
            comment:  comment.trim()
        });

        // Notify super admins
        try {
            const superAdmins = await User.find({ role: 'superadmin' });
            const isBugOrSupport = ['Bug Report', 'Support'].includes(category);
            for (const sa of superAdmins) {
                await notify({
                    userId: sa._id,
                    title: category === 'Bug Report' ? 'New Bug Reported' : category === 'Support' ? 'New Support Ticket' : 'New Platform Feedback',
                    message: `${req.user.name} (${req.user.role}) submitted: "${comment.substring(0, 50)}${comment.length > 50 ? '...' : ''}"`,
                    type: category === 'Bug Report' ? 'error' : category === 'Support' ? 'warning' : 'info',
                    category: isBugOrSupport ? 'feedback' : 'system',
                    link: isBugOrSupport ? '/super-admin/issues' : '/super-admin/platform-feedback'
                });
            }
        } catch (err) {
            console.error('Failed to notify superadmins of platform feedback:', err);
        }

        res.status(201).json({ message: 'Feedback submitted successfully', feedback });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ALL PLATFORM FEEDBACKS (super admin only) ────────────────────────────
// @route  GET /api/platform-feedback
const getAllPlatformFeedback = async (req, res) => {
    try {
        const page   = parseInt(req.query.page)  || 1;
        const limit  = parseInt(req.query.limit) || 20;
        const skip   = (page - 1) * limit;
        const filter = {};

        if (req.query.rating)   filter.rating   = Number(req.query.rating);
        if (req.query.category) filter.category = req.query.category;
        if (req.query.role)     filter.userRole  = req.query.role;
        if (req.query.unread === 'true') filter.isRead = false;

        const total    = await PlatformFeedback.countDocuments(filter);
        const feedbacks = await PlatformFeedback.find(filter)
            .populate('userId', 'name email role')
            .populate('pumpId', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // Summary stats
        const avgRating = await PlatformFeedback.aggregate([
            { $group: { _id: null, avg: { $avg: '$rating' }, total: { $sum: 1 } } }
        ]);
        const unreadCount = await PlatformFeedback.countDocuments({ isRead: false });
        const ratingBreakdown = await PlatformFeedback.aggregate([
            { $group: { _id: '$rating', count: { $sum: 1 } } },
            { $sort: { _id: -1 } }
        ]);

        res.json({
            feedbacks,
            total,
            page,
            pages: Math.ceil(total / limit),
            stats: {
                avgRating:     parseFloat((avgRating[0]?.avg || 0).toFixed(1)),
                totalFeedback: avgRating[0]?.total || 0,
                unreadCount,
                ratingBreakdown
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── MARK AS READ (super admin only) ─────────────────────────────────────────
// @route  PUT /api/platform-feedback/:id/read
const markPlatformFeedbackRead = async (req, res) => {
    try {
        await PlatformFeedback.findByIdAndUpdate(req.params.id, { isRead: true });
        res.json({ message: 'Marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── MARK ALL AS READ (super admin only) ─────────────────────────────────────
// @route  PUT /api/platform-feedback/read-all
const markAllPlatformFeedbackRead = async (req, res) => {
    try {
        await PlatformFeedback.updateMany({ isRead: false }, { isRead: true });
        res.json({ message: 'All marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE (super admin only) ────────────────────────────────────────────────
// @route  DELETE /api/platform-feedback/:id
const deletePlatformFeedback = async (req, res) => {
    try {
        await PlatformFeedback.findByIdAndDelete(req.params.id);
        res.json({ message: 'Feedback deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    submitPlatformFeedback,
    getAllPlatformFeedback,
    markPlatformFeedbackRead,
    markAllPlatformFeedbackRead,
    deletePlatformFeedback
};
