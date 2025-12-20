const User = require('../models/User');

// @desc    Get all customers
// @route   GET /api/admin/customers
const getAllCustomers = async (req, res) => {
    try {
        const customers = await User.find({ role: 'customer' }).select('-password');
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAllCustomers };
