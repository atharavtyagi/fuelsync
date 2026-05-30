const Pump = require('../models/Pump');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Settings = require('../models/Settings');

// ─── GET MY PUMP INFO ──────────────────────────────────────────────────────────
// @route   GET /api/pump/me
const getMyPump = async (req, res) => {
    try {
        const pump = await Pump.findById(req.user.pumpId);
        if (!pump) return res.status(404).json({ message: 'Pump not found' });
        res.json(pump);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE MY PUMP ────────────────────────────────────────────────────────────
// @route   PUT /api/pump/me
const updateMyPump = async (req, res) => {
    try {
        const pump = await Pump.findById(req.user.pumpId);
        if (!pump) return res.status(404).json({ message: 'Pump not found' });

        const allowedFields = ['name', 'phone', 'address', 'logo', 'themeColor'];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                // If companyName maps to a standard brand, prevent user from changing the themeColor
                if (field === 'themeColor') {
                    const colors = {
                        'Indian Oil': '#f97316',
                        'HPCL': '#1e40af',
                        'BPCL': '#eab308',
                        'Nayara Energy': '#06b6d4',
                        'Reliance BP': '#16a34a',
                        'Shell': '#ef4444'
                    };
                    if (pump.companyName && colors[pump.companyName]) {
                        return; // Skip themeColor update for branded pumps
                    }
                }
                pump[field] = req.body[field];
            }
        });

        await pump.save();
        res.json(pump);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// ─── GET PUMP STATS (Quick overview for dashboard) ────────────────────────────
// @route   GET /api/pump/stats
const getPumpStats = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const [
            totalCustomers,
            totalStaff,
            transactionsToday,
            revenueToday,
            pump
        ] = await Promise.all([
            User.countDocuments({ pumpId, role: 'customer' }),
            User.countDocuments({ pumpId, role: 'staff' }),
            Transaction.countDocuments({ pumpId, date: { $gte: todayStart } }),
            Transaction.aggregate([
                { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()), date: { $gte: todayStart } } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]),
            Pump.findById(pumpId)
        ]);

        res.json({
            totalCustomers,
            totalStaff,
            transactionsToday,
            revenueToday: revenueToday[0]?.total || 0,
            pump: {
                name: pump?.name,
                slug: pump?.slug,
                subscriptionPlan: pump?.subscriptionPlan,
                subscriptionStatus: pump?.subscriptionStatus,
                billingCycle: pump?.billingCycle || 'monthly',
                trialEndDate: pump?.trialEndDate
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET CUSTOMER REGISTRATION LINK ───────────────────────────────────────────
// @route   GET /api/pump/join-link
const getJoinLink = async (req, res) => {
    try {
        const pump = await Pump.findById(req.user.pumpId).select('slug name');
        if (!pump) return res.status(404).json({ message: 'Pump not found' });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const joinLink = `${frontendUrl}/join/${pump.slug}`;

        res.json({ joinLink, slug: pump.slug, pumpName: pump.name });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE SUBSCRIPTION PLAN ───────────────────────────────────────────────
// @route   PUT /api/pump/subscription
const updateSubscription = async (req, res) => {
    const { plan } = req.body;
    const validPlans = ['Starter', 'Standard', 'Enterprise'];
    if (!validPlans.includes(plan)) {
        return res.status(400).json({ message: `Invalid plan. Choose from: ${validPlans.join(', ')}` });
    }
    try {
        const pump = await Pump.findByIdAndUpdate(
            req.user.pumpId,
            { subscriptionPlan: plan, subscriptionStatus: 'active' },
            { new: true }
        );
        if (!pump) return res.status(404).json({ message: 'Pump not found' });
        res.json({ message: `Plan updated to ${plan}`, subscriptionPlan: pump.subscriptionPlan, subscriptionStatus: pump.subscriptionStatus });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getMyPump, updateMyPump, getPumpStats, getJoinLink, updateSubscription };
