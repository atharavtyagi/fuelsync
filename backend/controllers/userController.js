const User = require('../models/User');
const Pump = require('../models/Pump');
const generateToken = require('../utils/generateToken');
const Shift = require('../models/Shift');

// ─── GET USER PROFILE ──────────────────────────────────────────────────────────
// @route   GET /api/users/profile
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!user.referralCode) {
            const base = user.name.substring(0, 3).toUpperCase();
            user.referralCode = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
            await user.save();
        }

        // Fetch pump details to populate phone/address for owners
        let phone = user.phone;
        let address = user.address;
        if (user.role === 'owner' && user.pumpId) {
            const pump = await Pump.findById(user.pumpId);
            if (pump) {
                if (!phone) phone = pump.phone;
                if (!address) address = pump.address;
            }
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            pumpId: user.pumpId,
            points: user.points,
            phone: phone || '',
            address: address || '',
            bio: user.bio,
            avatar: user.avatar,
            referralCode: user.referralCode,
            isActive: user.isActive,
            createdAt: user.createdAt
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE USER PROFILE ───────────────────────────────────────────────────────
// @route   PUT /api/users/profile
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
        user.address = req.body.address !== undefined ? req.body.address : user.address;
        user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
        user.avatar = req.body.avatar !== undefined ? req.body.avatar : user.avatar;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        // Sync with Pump if the user is owner
        if (updatedUser.role === 'owner' && updatedUser.pumpId) {
            await Pump.findByIdAndUpdate(updatedUser.pumpId, {
                phone: updatedUser.phone,
                address: updatedUser.address
            });
        }

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            pumpId: updatedUser.pumpId,
            points: updatedUser.points,
            phone: updatedUser.phone,
            address: updatedUser.address,
            bio: updatedUser.bio,
            avatar: updatedUser.avatar,
            referralCode: updatedUser.referralCode,
            token: generateToken(updatedUser._id, updatedUser.role, updatedUser.pumpId)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET PUMP CUSTOMERS (Owner/Staff) ─────────────────────────────────────────
// @route   GET /api/users/customers
const getPumpCustomers = async (req, res) => {
    const pumpId = req.user.pumpId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    try {
        const query = {
            pumpId,
            role: 'customer',
            ...(search ? { $or: [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ]} : {})
        };

        const total = await User.countDocuments(query);
        const customers = await User.find(query)
            .select('-password')
            .populate('referredBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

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

        res.json({ customers: customersWithReferrals, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET PUMP STAFF ────────────────────────────────────────────────────────────
// @route   GET /api/users/staff
const getPumpStaff = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const staff = await User.find({ pumpId, role: 'staff' }).select('-password');
        res.json(staff);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE USER ───────────────────────────────────────────────────────────────
// @route   DELETE /api/users/:id
const deleteUser = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const user = await User.findOne({ _id: req.params.id, pumpId });
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Handle referral points reversal if this user was referred by someone
        const Referral = require('../models/Referral');
        const Transaction = require('../models/Transaction');
        const notify = require('../utils/notifyUser');

        const referrals = await Referral.find({ referredId: user._id, pumpId });
        for (const ref of referrals) {
            if (ref.status === 'completed') {
                const referrer = await User.findById(ref.referrerId);
                if (referrer) {
                    // Reverse points
                    referrer.points = Math.max(0, referrer.points - ref.points);
                    await referrer.save();

                    // Delete the referrer's Referral Bonus transaction log
                    await Transaction.deleteOne({
                        pumpId,
                        userId: ref.referrerId,
                        fuelType: 'Referral Bonus',
                        pointsEarned: ref.points
                    });

                    // Notify referrer
                    try {
                        await notify({
                            pumpId,
                            userId: ref.referrerId,
                            title: 'Points Deducted (Referral Removed)',
                            message: `A customer you referred (${user.name}) was removed. ${ref.points} referral points have been deducted.`,
                            type: 'warning',
                            category: 'points',
                            link: '/customer/transactions'
                        });
                    } catch (notifErr) {
                        console.error('Failed to send referral reversal notification:', notifErr);
                    }
                }
            }
            await ref.deleteOne();
        }

        await user.deleteOne();
        res.json({ message: 'User removed and referral rewards reversed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── TOGGLE USER ACTIVE STATUS ─────────────────────────────────────────────────
// @route   PUT /api/users/:id/toggle-active
const toggleUserActive = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const user = await User.findOne({ _id: req.params.id, pumpId });
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.isActive = !user.isActive;
        await user.save();
        res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const Referral = require('../models/Referral');

// ─── GET MY REFERRALS ──────────────────────────────────────────────────────────
// @route   GET /api/users/referrals
const getMyReferrals = async (req, res) => {
    try {
        const referrals = await Referral.find({
            referrerId: req.user._id,
            pumpId: req.user.pumpId
        })
        .populate('referredId', 'name email createdAt')
        .sort({ date: -1 });

        res.json(referrals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET PUMP SHIFTS (Owner) ──────────────────────────────────────────────────
// @route   GET /api/users/staff/shifts
const getPumpShifts = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const shifts = await Shift.find({ pumpId })
            .populate('userId', 'name email')
            .sort({ loginTime: -1 });
        res.json(shifts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET PUMP AUDIT LOGS (Owner) ──────────────────────────────────────────────
// @route   GET /api/users/audit-logs
const getPumpAuditLogs = async (req, res) => {
    const pumpId = req.user.pumpId;
    const { action, startDate, endDate, search } = req.query;

    try {
        const AuditLog = require('../models/AuditLog');
        const query = { pumpId };

        if (action) {
            query.action = action;
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        let auditLogs = await AuditLog.find(query)
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 });

        if (search) {
            const cleanSearch = search.toLowerCase();
            auditLogs = auditLogs.filter(log => 
                (log.details && log.details.toLowerCase().includes(cleanSearch)) ||
                (log.action && log.action.toLowerCase().includes(cleanSearch)) ||
                (log.userId && log.userId.name && log.userId.name.toLowerCase().includes(cleanSearch)) ||
                (log.userId && log.userId.email && log.userId.email.toLowerCase().includes(cleanSearch))
            );
        }

        res.json(auditLogs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    getUserProfile, 
    updateUserProfile, 
    getPumpCustomers, 
    getPumpStaff, 
    deleteUser, 
    toggleUserActive,
    getMyReferrals,
    getPumpShifts,
    getPumpAuditLogs
};
