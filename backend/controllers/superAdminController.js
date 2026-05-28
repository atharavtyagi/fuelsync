const Pump = require('../models/Pump');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');
const notify = require('../utils/notifyUser');

// ─── GET PLATFORM STATS ────────────────────────────────────────────────────────
// @route   GET /api/super-admin/stats
const getPlatformStats = async (req, res) => {
    try {
        const [
            totalPumps,
            activePumps,
            trialPumps,
            suspendedPumps,
            totalUsers,
            totalOwners,
            totalCustomers,
            revenueAgg,
            recentPumps
        ] = await Promise.all([
            Pump.countDocuments(),
            Pump.countDocuments({ subscriptionStatus: 'active' }),
            Pump.countDocuments({ subscriptionStatus: 'trial' }),
            Pump.countDocuments({ subscriptionStatus: 'suspended' }),
            User.countDocuments({ role: { $ne: 'superadmin' } }),
            User.countDocuments({ role: 'owner' }),
            User.countDocuments({ role: 'customer' }),
            Transaction.aggregate([
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]),
            Pump.find().sort({ createdAt: -1 }).limit(5).select('name slug subscriptionPlan subscriptionStatus createdAt')
        ]);

        // Plan distribution
        const planDist = await Pump.aggregate([
            { $group: { _id: '$subscriptionPlan', count: { $sum: 1 } } }
        ]);

        // Monthly signups (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1);

        const monthlySignups = await Pump.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.json({
            overview: {
                totalPumps,
                activePumps,
                trialPumps,
                suspendedPumps,
                totalUsers,
                totalOwners,
                totalCustomers,
                totalRevenue: revenueAgg[0]?.total || 0
            },
            planDistribution: planDist,
            monthlySignups,
            recentPumps
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ALL PUMPS ─────────────────────────────────────────────────────────────
// @route   GET /api/super-admin/pumps
const getAllPumps = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const status = req.query.status || '';

    try {
        const query = {
            ...(search ? { $or: [
                { name: { $regex: search, $options: 'i' } },
                { slug: { $regex: search, $options: 'i' } },
                { businessEmail: { $regex: search, $options: 'i' } }
            ]} : {}),
            ...(status ? { subscriptionStatus: status } : {})
        };

        const total = await Pump.countDocuments(query);
        const pumps = await Pump.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // Attach customer/staff counts for each pump
        const pumpsWithStats = await Promise.all(pumps.map(async (pump) => {
            const [customers, staff, revenue] = await Promise.all([
                User.countDocuments({ pumpId: pump._id, role: 'customer' }),
                User.countDocuments({ pumpId: pump._id, role: 'staff' }),
                Transaction.aggregate([
                    { $match: { pumpId: pump._id } },
                    { $group: { _id: null, total: { $sum: '$amount' } } }
                ])
            ]);
            return {
                ...pump.toObject(),
                stats: { customers, staff, revenue: revenue[0]?.total || 0 }
            };
        }));

        res.json({ pumps: pumpsWithStats, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET SINGLE PUMP ───────────────────────────────────────────────────────────
// @route   GET /api/super-admin/pumps/:id
const getPumpById = async (req, res) => {
    try {
        const pump = await Pump.findById(req.params.id);
        if (!pump) return res.status(404).json({ message: 'Pump not found' });

        const owner = await User.findOne({ pumpId: pump._id, role: 'owner' }).select('-password');
        const stats = {
            customers: await User.countDocuments({ pumpId: pump._id, role: 'customer' }),
            staff: await User.countDocuments({ pumpId: pump._id, role: 'staff' }),
            transactions: await Transaction.countDocuments({ pumpId: pump._id })
        };

        res.json({ pump, owner, stats });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── SUSPEND PUMP ──────────────────────────────────────────────────────────────
// @route   PUT /api/super-admin/pumps/:id/suspend
const suspendPump = async (req, res) => {
    try {
        const pump = await Pump.findByIdAndUpdate(
            req.params.id,
            { subscriptionStatus: 'suspended', isActive: false },
            { new: true }
        );
        if (!pump) return res.status(404).json({ message: 'Pump not found' });

        // Notify super admins
        try {
            const superAdmins = await User.find({ role: 'superadmin' });
            for (const sa of superAdmins) {
                await notify({
                    userId: sa._id,
                    title: 'Pump Suspended',
                    message: `Pump "${pump.name}" has been suspended.`,
                    type: 'warning',
                    category: 'system',
                    link: '/super-admin/pumps'
                });
            }
        } catch (err) {
            console.error(err);
        }

        res.json({ message: `Pump "${pump.name}" has been suspended`, pump });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── ACTIVATE PUMP ─────────────────────────────────────────────────────────────
// @route   PUT /api/super-admin/pumps/:id/activate
const activatePump = async (req, res) => {
    try {
        const pump = await Pump.findByIdAndUpdate(
            req.params.id,
            { subscriptionStatus: 'active', isActive: true },
            { new: true }
        );
        if (!pump) return res.status(404).json({ message: 'Pump not found' });

        // Notify super admins
        try {
            const superAdmins = await User.find({ role: 'superadmin' });
            for (const sa of superAdmins) {
                await notify({
                    userId: sa._id,
                    title: 'Pump Activated',
                    message: `Pump "${pump.name}" has been activated.`,
                    type: 'success',
                    category: 'system',
                    link: '/super-admin/pumps'
                });
            }
        } catch (err) {
            console.error(err);
        }

        res.json({ message: `Pump "${pump.name}" has been activated`, pump });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE SUBSCRIPTION ───────────────────────────────────────────────────────
// @route   PUT /api/super-admin/pumps/:id/subscription
const updateSubscription = async (req, res) => {
    const { subscriptionPlan, subscriptionStatus, renewalDate, trialEndDate } = req.body;
    try {
        const updates = {};
        if (subscriptionPlan) updates.subscriptionPlan = subscriptionPlan;
        if (subscriptionStatus) updates.subscriptionStatus = subscriptionStatus;
        if (renewalDate !== undefined) updates.renewalDate = renewalDate;
        if (trialEndDate !== undefined) updates.trialEndDate = trialEndDate;

        const pump = await Pump.findByIdAndUpdate(req.params.id, updates, { new: true });
        if (!pump) return res.status(404).json({ message: 'Pump not found' });

        // Notify super admins
        try {
            const superAdmins = await User.find({ role: 'superadmin' });
            for (const sa of superAdmins) {
                await notify({
                    userId: sa._id,
                    title: 'Subscription Updated',
                    message: `Pump "${pump.name}" plan updated to ${pump.subscriptionPlan} (${pump.subscriptionStatus}).`,
                    type: 'success',
                    category: 'system',
                    link: '/super-admin/pumps'
                });
            }
        } catch (err) {
            console.error(err);
        }

        res.json({ message: 'Subscription updated', pump });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ALL USERS (Platform-wide) ────────────────────────────────────────────
// @route   GET /api/super-admin/users
const getAllUsers = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';

    try {
        const query = { role: { $ne: 'superadmin' } };

        if (role) {
            query.role = role;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const total = await User.countDocuments(query);
        const users = await User.find(query)
            .select('-password')
            .populate('pumpId', 'name slug')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({ users, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getPlatformStats,
    getAllPumps,
    getPumpById,
    suspendPump,
    activatePump,
    updateSubscription,
    getAllUsers
};
