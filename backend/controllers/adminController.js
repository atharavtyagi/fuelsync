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
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getCustomers };
