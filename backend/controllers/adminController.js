const User = require('../models/User');

// @desc    Get all customers for admin (pump-scoped)
// @route   GET /api/admin/customers
const getCustomers = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const customers = await User.find({ pumpId, role: 'customer' })
            .select('-password')
            .populate('referredBy', 'name email')
            .sort({ createdAt: -1 });

        // Fetch and attach referral records for each customer
        const Referral = require('../models/Referral');
        const customersWithReferrals = await Promise.all(customers.map(async (c) => {
            const customerObj = c.toObject();
            if (c.referredBy) {
                const refRecord = await Referral.findOne({ referredId: c._id, pumpId });
                if (refRecord) {
                    customerObj.referralDetails = {
                        status: refRecord.status,
                        points: refRecord.points,
                        accumulatedLiters: refRecord.accumulatedLiters,
                        requiredLiters: refRecord.requiredLiters,
                        accumulatedAmount: refRecord.accumulatedAmount,
                        requiredAmount: refRecord.requiredAmount,
                        date: refRecord.date
                    };
                }
            }
            return customerObj;
        }));

        res.json(customersWithReferrals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getCustomers };
