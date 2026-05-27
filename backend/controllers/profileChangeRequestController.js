const ProfileChangeRequest = require('../models/ProfileChangeRequest');
const User = require('../models/User');
const notify = require('../utils/notifyUser');

// ─── CUSTOMER: Submit a profile change request ────────────────────────────────
// @route POST /api/profile-requests
const submitProfileChangeRequest = async (req, res) => {
    try {
        const { name, phone, address, bio } = req.body;

        // Block if already has a pending request
        const existing = await ProfileChangeRequest.findOne({
            userId: req.user._id,
            status: 'pending'
        });
        if (existing) {
            return res.status(400).json({
                message: 'You already have a pending profile change request. Please wait for it to be reviewed.'
            });
        }

        // Fetch original values for comparison
        const currentUser = await User.findById(req.user._id).select('name phone address bio');

        const request = await ProfileChangeRequest.create({
            userId: req.user._id,
            pumpId: req.user.pumpId,
            requestedChanges: { name, phone, address, bio },
            originalValues: {
                name:    currentUser.name    || '',
                phone:   currentUser.phone   || '',
                address: currentUser.address || '',
                bio:     currentUser.bio     || '',
            }
        });

        // Notify the pump owner about the pending request
        const owner = await User.findOne({ pumpId: req.user.pumpId, role: 'owner' });
        if (owner) {
            await notify({
                pumpId: req.user.pumpId,
                userId: owner._id,
                title: 'Profile Change Request',
                message: `${currentUser.name} has submitted a profile update request for your review.`,
                type: 'warning',
                category: 'profile',
                link: '/customers'
            });
        }

        res.status(201).json({ message: 'Profile change request submitted. Waiting for owner approval.', request });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── CUSTOMER: Get their own pending request ──────────────────────────────────
// @route GET /api/profile-requests/my
const getMyProfileRequest = async (req, res) => {
    try {
        const request = await ProfileChangeRequest.findOne({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.json({ request: request || null });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── OWNER: Get all pending requests for their pump ──────────────────────────
// @route GET /api/profile-requests
const getPumpProfileRequests = async (req, res) => {
    try {
        const status = req.query.status || 'pending';
        const requests = await ProfileChangeRequest.find({
            pumpId: req.user.pumpId,
            ...(status !== 'all' && { status })
        })
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 });

        const pendingCount = await ProfileChangeRequest.countDocuments({
            pumpId: req.user.pumpId,
            status: 'pending'
        });

        res.json({ requests, pendingCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── OWNER: Approve a request → apply changes to user ────────────────────────
// @route PUT /api/profile-requests/:id/approve
const approveProfileRequest = async (req, res) => {
    try {
        const request = await ProfileChangeRequest.findOne({
            _id: req.params.id,
            pumpId: req.user.pumpId
        });
        if (!request) return res.status(404).json({ message: 'Request not found' });
        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'Request already reviewed' });
        }

        // Apply changes to the user
        const changes = request.requestedChanges;
        await User.findByIdAndUpdate(request.userId, {
            ...(changes.name    && { name: changes.name }),
            ...(changes.phone   && { phone: changes.phone }),
            ...(changes.address && { address: changes.address }),
            ...(changes.bio     && { bio: changes.bio }),
        });

        // Mark request as approved
        request.status      = 'approved';
        request.reviewedBy  = req.user._id;
        request.reviewedAt  = new Date();
        await request.save();

        // Notify the customer their request was approved
        await notify({
            pumpId: request.pumpId,
            userId: request.userId,
            title: 'Profile Update Approved ✓',
            message: 'Your profile change request has been approved by the pump owner. Your details are now updated.',
            type: 'success',
            category: 'profile',
            link: '/customer/profile'
        });

        res.json({ message: 'Profile change approved and applied successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── OWNER: Reject a request ──────────────────────────────────────────────────
// @route PUT /api/profile-requests/:id/reject
const rejectProfileRequest = async (req, res) => {
    try {
        const { reason } = req.body;
        const request = await ProfileChangeRequest.findOne({
            _id: req.params.id,
            pumpId: req.user.pumpId
        });
        if (!request) return res.status(404).json({ message: 'Request not found' });
        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'Request already reviewed' });
        }

        request.status          = 'rejected';
        request.reviewedBy      = req.user._id;
        request.reviewedAt      = new Date();
        request.rejectionReason = reason || '';
        await request.save();

        // Notify the customer their request was rejected
        await notify({
            pumpId: request.pumpId,
            userId: request.userId,
            title: 'Profile Update Rejected',
            message: `Your profile change request was rejected.${ reason ? ` Reason: ${reason}` : ' No reason provided.' } You may submit a new request.`,
            type: 'error',
            category: 'profile',
            link: '/customer/profile'
        });

        res.json({ message: 'Profile change request rejected.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    submitProfileChangeRequest,
    getMyProfileRequest,
    getPumpProfileRequests,
    approveProfileRequest,
    rejectProfileRequest
};
