const PlatformFeedback = require('../models/PlatformFeedback');
const User = require('../models/User');
const notify = require('../utils/notifyUser');

// ─── SUBMIT PLATFORM FEEDBACK (any logged-in user) ────────────────────────────
// @route  POST /api/platform-feedback
const submitPlatformFeedback = async (req, res) => {
    try {
        const { rating, category, comment } = req.body;

        const isBugOrSupport = ['Bug Report', 'Support'].includes(category);
        if (!comment || (!isBugOrSupport && !rating)) {
            return res.status(400).json({ message: !comment ? 'Comment is required' : 'Rating is required' });
        }

        const feedback = await PlatformFeedback.create({
            userId:   req.user._id,
            pumpId:   req.user.pumpId || null,
            userRole: req.user.role,
            rating:   rating ? Number(rating) : undefined,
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
        if (req.query.category) {
            filter.category = req.query.category;
        } else if (req.query.excludeIssues === 'true') {
            filter.category = { $nin: ['Bug Report', 'Support'] };
        } else if (req.query.onlyIssues === 'true') {
            filter.category = { $in: ['Bug Report', 'Support'] };
        }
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

// ─── MARK AS READ / RESOLVE (super admin only) ──────────────────────────────
// @route  PUT /api/platform-feedback/:id/read
const markPlatformFeedbackRead = async (req, res) => {
    const { comment } = req.body;
    try {
        const ticket = await PlatformFeedback.findById(req.params.id);
        if (!ticket) return res.status(404).json({ message: 'Feedback/Ticket not found' });

        ticket.isRead = true;
        ticket.status = 'resolved';

        if (comment && comment.trim()) {
            ticket.comments.push({
                senderId: req.user._id,
                senderRole: req.user.role,
                senderName: req.user.name,
                text: comment.trim(),
                createdAt: new Date()
            });
        }

        await ticket.save();

        // Notify user if it is a Bug Report or Support ticket
        if (['Bug Report', 'Support'].includes(ticket.category)) {
            try {
                await notify({
                    pumpId: ticket.pumpId,
                    userId: ticket.userId,
                    title: 'Support Ticket Resolved',
                    message: comment 
                        ? `Resolved: "${comment.substring(0, 45)}..."` 
                        : `Your ticket regarding "${ticket.comment.substring(0, 20)}..." has been resolved.`,
                    type: 'success',
                    category: 'system',
                    link: '/support-tickets'
                });
            } catch (err) {
                console.error('Failed to send resolve notification:', err);
            }
        }
        res.json({ message: 'Ticket resolved successfully', feedback: ticket });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── MARK ALL AS READ (super admin only) ─────────────────────────────────────
// @route  PUT /api/platform-feedback/read-all
const markAllPlatformFeedbackRead = async (req, res) => {
    try {
        await PlatformFeedback.updateMany({ isRead: false }, { isRead: true, status: 'resolved' });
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

// ─── GET MY SUPPORT TICKETS ────────────────────────────────────────────────────
// @route  GET /api/platform-feedback/my-tickets
const getMyTickets = async (req, res) => {
    try {
        const tickets = await PlatformFeedback.find({
            userId: req.user._id,
            category: { $in: ['Bug Report', 'Support'] }
        })
        .sort({ createdAt: -1 });

        res.json(tickets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET TICKET BY ID ──────────────────────────────────────────────────────────
// @route  GET /api/platform-feedback/:id
const getTicketById = async (req, res) => {
    try {
        const ticket = await PlatformFeedback.findById(req.params.id)
            .populate('userId', 'name email role')
            .populate('pumpId', 'name');

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Only let the author or a superadmin view the ticket
        if (req.user.role !== 'superadmin' && ticket.userId._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this ticket' });
        }

        res.json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── ADD TICKET COMMENT ────────────────────────────────────────────────────────
// @route  POST /api/platform-feedback/:id/comments
const addTicketComment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        const ticket = await PlatformFeedback.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Only let the author or a superadmin comment
        if (req.user.role !== 'superadmin' && ticket.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to comment on this ticket' });
        }

        const newComment = {
            senderId: req.user._id,
            senderRole: req.user.role,
            senderName: req.user.name,
            text: text.trim(),
            createdAt: new Date()
        };

        ticket.comments.push(newComment);
        
        // Adjust read/resolve status
        if (req.user.role === 'superadmin') {
            ticket.isRead = true; // Admin responded
        } else {
            ticket.isRead = false; // Requires admin attention
            ticket.status = 'open'; // Re-open if resolved and user comments
        }

        await ticket.save();

        // Notify other party
        try {
            if (req.user.role === 'superadmin') {
                // Notify user
                await notify({
                    pumpId: ticket.pumpId,
                    userId: ticket.userId,
                    title: 'New Reply on Support Ticket',
                    message: `Support Team: "${text.substring(0, 45)}..."`,
                    type: 'info',
                    category: 'system',
                    link: '/support-tickets'
                });
            } else {
                // Notify super admins
                const superAdmins = await User.find({ role: 'superadmin' });
                for (const sa of superAdmins) {
                    await notify({
                        userId: sa._id,
                        title: 'User Replied on Support Ticket',
                        message: `${req.user.name}: "${text.substring(0, 45)}..."`,
                        type: 'info',
                        category: 'feedback',
                        link: '/super-admin/issues'
                    });
                }
            }
        } catch (err) {
            console.error('Failed to send notification for ticket comment:', err);
        }

        res.json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    submitPlatformFeedback,
    getAllPlatformFeedback,
    markPlatformFeedbackRead,
    markAllPlatformFeedbackRead,
    deletePlatformFeedback,
    getMyTickets,
    getTicketById,
    addTicketComment
};
