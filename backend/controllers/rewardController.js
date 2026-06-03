const Redemption = require('../models/Redemption');
const User = require('../models/User');
const notify = require('../utils/notifyUser');
const { logAction } = require('../utils/auditLogger');

// ─── REQUEST REDEMPTION ────────────────────────────────────────────────────────
// @route   POST /api/rewards/redeem
const requestRedemption = async (req, res) => {
    const { userId, points } = req.body;
    const pumpId = req.user.pumpId;

    try {
        const user = await User.findOne({ _id: userId, pumpId });
        if (!user) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        if (user.points < points) {
            return res.status(400).json({ message: 'Insufficient points' });
        }

        const redemption = await Redemption.create({ pumpId, userId, points });
        res.status(201).json(redemption);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET REDEMPTIONS (Admin/Owner) ────────────────────────────────────────────
// @route   GET /api/rewards
const getRedemptions = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const redemptions = await Redemption.find({ pumpId })
            .populate('userId', 'name email')
            .sort({ requestDate: -1 });
        res.json(redemptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── APPROVE/REJECT REDEMPTION ─────────────────────────────────────────────────
// @route   PUT /api/rewards/:id
const updateRedemptionStatus = async (req, res) => {
    const { status } = req.body;
    const pumpId = req.user.pumpId;

    try {
        const redemption = await Redemption.findOne({ _id: req.params.id, pumpId });
        if (!redemption) {
            return res.status(404).json({ message: 'Redemption request not found' });
        }

        if (redemption.status !== 'pending') {
            return res.status(400).json({ message: 'Request already processed' });
        }

        if (status === 'approved') {
            const user = await User.findById(redemption.userId);
            user.points -= redemption.points;
            redemption.remainingAmount = redemption.points;
            await user.save();
        }

        redemption.status = status;
        redemption.processedDate = Date.now();
        await redemption.save();

        await notify({
            pumpId,
            userId: redemption.userId,
            title: status === 'approved' ? '🎉 Reward Redeemed!' : 'Redemption Rejected',
            message: status === 'approved'
                ? `Your ${redemption.points} points have been approved for redemption. Use them on your next visit!`
                : `Your redemption request for ${redemption.points} points was rejected. Please contact the pump owner.`,
            type: status === 'approved' ? 'success' : 'error',
            category: 'reward',
            link: '/customer/rewards'
        });

        const customer = await User.findById(redemption.userId);
        await logAction({
            req,
            action: 'REDEMPTION_APPROVAL',
            details: `${status === 'approved' ? 'Approved' : 'Rejected'} redemption request of ${redemption.points} points for customer ${customer?.name || 'Unknown'}.`,
            targetId: redemption._id,
            targetModel: 'Redemption'
        });

        res.json(redemption);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET USER REDEMPTIONS ─────────────────────────────────────────────────────
// @route   GET /api/rewards/user/:userId
const getUserRedemptions = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const redemptions = await Redemption.find({ userId: req.params.userId, pumpId })
            .sort({ requestDate: -1 });
        res.json(redemptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET AVAILABLE REDEMPTION BALANCE ─────────────────────────────────────────
// @route   GET /api/rewards/available/:userId
const getAvailableRedemptions = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const approvedRedemptions = await Redemption.find({
            userId: req.params.userId,
            pumpId,
            status: 'approved'
        });

        let totalAvailable = 0;
        const validRedemptions = [];

        for (const redemption of approvedRedemptions) {
            let currentAmount = redemption.remainingAmount;
            if (currentAmount === undefined || currentAmount === null) {
                currentAmount = redemption.points;
                redemption.remainingAmount = currentAmount;
                await redemption.save();
            }
            if (currentAmount > 0) {
                totalAvailable += currentAmount;
                validRedemptions.push({ ...redemption.toObject(), remainingAmount: currentAmount });
            }
        }

        res.json({ available: totalAvailable, redemptions: validRedemptions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    requestRedemption,
    getRedemptions,
    updateRedemptionStatus,
    getUserRedemptions,
    getAvailableRedemptions
};
