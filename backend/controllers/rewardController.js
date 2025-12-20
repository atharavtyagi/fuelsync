const Redemption = require('../models/Redemption');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Request redemption
// @route   POST /api/rewards/redeem
const requestRedemption = async (req, res) => {
    const { userId, points } = req.body;

    try {
        const user = await User.findById(userId);

        if (user.points < points) {
            return res.status(400).json({ message: 'Insufficient points' });
        }

        const redemption = await Redemption.create({ userId, points });
        res.status(201).json(redemption);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get redemption requests (Admin)
// @route   GET /api/rewards
const getRedemptions = async (req, res) => {
    try {
        const redemptions = await Redemption.find().populate('userId', 'name email').sort({ requestDate: -1 });
        res.json(redemptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve/Reject redemption
// @route   PUT /api/rewards/:id
const updateRedemptionStatus = async (req, res) => {
    const { status } = req.body;

    try {
        const redemption = await Redemption.findById(req.params.id);

        if (!redemption) {
            return res.status(404).json({ message: 'Redemption request not found' });
        }

        if (redemption.status !== 'pending') {
            return res.status(400).json({ message: 'Request already processed' });
        }

        redemption.status = status;
        redemption.processedDate = Date.now();
        await redemption.save();

        if (status === 'approved') {
            const user = await User.findById(redemption.userId);
            user.points -= redemption.points;
            await user.save();
        }

        await Notification.create({
            userId: redemption.userId,
            message: `Your redemption request for ${redemption.points} points has been ${status}.`,
            type: status === 'approved' ? 'success' : 'error'
        });

        res.json(redemption);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Get user redemption history
// @route GET /api/rewards/user/:userId
const getUserRedemptions = async (req, res) => {
    try {
        const redemptions = await Redemption.find({ userId: req.params.userId }).sort({ requestDate: -1 });
        res.json(redemptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = { requestRedemption, getRedemptions, updateRedemptionStatus, getUserRedemptions };
