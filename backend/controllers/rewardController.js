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

        if (status === 'approved') {
            const user = await User.findById(redemption.userId);
            user.points -= redemption.points;
            redemption.remainingAmount = redemption.points; // Initialize remaining amount
            await user.save();
        }

        redemption.status = status;
        redemption.processedDate = Date.now();
        await redemption.save();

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

// @desc Get available approved redemption balance
// @route GET /api/rewards/available/:userId
const getAvailableRedemptions = async (req, res) => {
    try {
        console.log(`Checking available redemptions for UserID: ${req.params.userId}`);

        // Find ALL approved redemptions to check for missing remainingAmount
        const approvedRedemptions = await Redemption.find({
            userId: req.params.userId,
            status: 'approved'
        });

        console.log(`Found ${approvedRedemptions.length} approved redemptions.`);

        let totalAvailable = 0;
        const validRedemptions = [];

        for (const redemption of approvedRedemptions) {
            let currentAmount = redemption.remainingAmount;

            // Robust check: If remainingAmount is missing, assume it's the full points amount
            if (currentAmount === undefined || currentAmount === null) {
                currentAmount = redemption.points;

                // Fix DB in background
                redemption.remainingAmount = currentAmount;
                await redemption.save();
            }

            if (currentAmount > 0) {
                totalAvailable += currentAmount;
                validRedemptions.push({
                    ...redemption.toObject(),
                    remainingAmount: currentAmount
                });
            }
        }

        console.log(`Total Available: ${totalAvailable}`);
        res.json({ available: totalAvailable, redemptions: validRedemptions });
    } catch (error) {
        console.error("Error in getAvailableRedemptions:", error);
        res.status(500).json({ message: error.message });
    }
}

module.exports = { requestRedemption, getRedemptions, updateRedemptionStatus, getUserRedemptions, getAvailableRedemptions };
