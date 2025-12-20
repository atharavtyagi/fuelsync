const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Add new transaction
// @route   POST /api/transactions
const addTransaction = async (req, res) => {
    const { userId, fuelType, liters, amount } = req.body;
    const pointsEarned = Math.floor(amount / 100);

    try {
        const transaction = await Transaction.create({
            userId,
            fuelType,
            liters,
            amount,
            pointsEarned,
        });

        const user = await User.findById(userId);
        user.points += pointsEarned;

        // Check for Referral Reward (First Transaction Only)
        if (user.referredBy && !user.isReferralRewardClaimed) {
            const referrer = await User.findById(user.referredBy);
            if (referrer) {
                referrer.points += 500; // Bonus Points
                await referrer.save();

                await Notification.create({
                    userId: referrer._id,
                    message: `You earned 500 Bonus Points for referring ${user.name}!`,
                    type: 'success'
                });

                user.isReferralRewardClaimed = true;
            }
        }

        await user.save();

        await Notification.create({
            userId,
            message: `You earned ${pointsEarned} points for your fuel purchase!`,
            type: 'success'
        });

        res.status(201).json(transaction);
    } catch (error) {
        console.error('Add Transaction Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user transactions
// @route   GET /api/transactions/:userId
const getUserTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.params.userId }).sort({ date: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all transactions (Admin)
// @route   GET /api/transactions
const getAllTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find().populate('userId', 'name email').sort({ date: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Analytics (Admin)
// @route   GET /api/transactions/analytics
// @desc    Get Analytics (Admin)
// @route   GET /api/transactions/analytics
const getAnalytics = async (req, res) => {
    try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const lastWeekStart = new Date();
        lastWeekStart.setDate(todayStart.getDate() - 6);
        lastWeekStart.setHours(0, 0, 0, 0);

        // 1. Total Sales & Liters (All time)
        const totalSalesAgg = await Transaction.aggregate([
            { $group: { _id: null, total: { $sum: '$amount' }, totalLiters: { $sum: '$liters' } } }
        ]);

        // 2. Total Loyalty Points (All Users) - Sum of current points held by users
        const totalPointsAgg = await User.aggregate([
            { $group: { _id: null, total: { $sum: '$points' } } }
        ]);

        // 3. Redeemed Value (Approved Redemptions) - Assuming 1 Point = ₹1 for display, or just returning points
        // If you store value in redemption, use that. For now summing points.
        const Redemption = require('../models/Redemption');
        const redeemedAgg = await Redemption.aggregate([
            { $match: { status: 'approved' } },
            { $group: { _id: null, total: { $sum: '$points' } } }
        ]);

        // 4. Transactions Today
        const transactionsToday = await Transaction.countDocuments({
            date: { $gte: todayStart }
        });

        // 5. New Customers Today
        const newCustomers = await User.countDocuments({
            role: 'customer',
            createdAt: { $gte: todayStart }
        });

        // 6. Weekly Sales Chart Data
        const salesByDay = await Transaction.aggregate([
            { $match: { date: { $gte: lastWeekStart } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                    sales: { $sum: "$amount" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Format dates for chart (Mon, Tue, etc.)
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const chartData = [];
        for (let i = 0; i <= 6; i++) {
            const d = new Date(lastWeekStart);
            d.setDate(lastWeekStart.getDate() + i);
            const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
            const dayName = days[d.getDay()];

            const found = salesByDay.find(s => s._id === dateStr);
            chartData.push({
                name: dayName,
                sales: found ? found.sales : 0,
                goal: 5000 // Mock goal for reference
            });
        }

        // 7. Loyal Customers (Top 3 by points)
        const topCustomers = await User.find({ role: 'customer' })
            .sort({ points: -1 })
            .limit(3)
            .select('name points email');

        res.json({
            stats: {
                totalSales: totalSalesAgg[0]?.total || 0,
                totalLiters: totalSalesAgg[0]?.totalLiters || 0,
                totalPoints: totalPointsAgg[0]?.total || 0,
                redeemedValue: redeemedAgg[0]?.total || 0,
                transactionsToday,
                newCustomers
            },
            chartData,
            topCustomers
        });
    } catch (error) {
        console.error("Analytics Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (transaction) {
            // Revert points from old transaction
            const user = await User.findById(transaction.userId);
            if (user) {
                user.points -= transaction.pointsEarned;
            }

            // Update transaction details
            transaction.fuelType = req.body.fuelType || transaction.fuelType;
            transaction.liters = req.body.liters || transaction.liters;
            transaction.amount = req.body.amount || transaction.amount;

            // Calculate new points
            const newPoints = Math.floor(transaction.amount / 100);
            transaction.pointsEarned = newPoints;

            // Add new points to user
            if (user) {
                user.points += newPoints;
                await user.save();
            }

            const updatedTransaction = await transaction.save();
            res.json(updatedTransaction);
        } else {
            res.status(404).json({ message: 'Transaction not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (transaction) {
            // Remove points from user
            const user = await User.findById(transaction.userId);
            if (user) {
                user.points -= transaction.pointsEarned;
                // Ensure points don't go negative
                if (user.points < 0) user.points = 0;
                await user.save();
            }

            await transaction.deleteOne();
            res.json({ message: 'Transaction removed' });
        } else {
            res.status(404).json({ message: 'Transaction not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addTransaction,
    getUserTransactions,
    getAllTransactions,
    getAnalytics,
    updateTransaction,
    deleteTransaction
};
