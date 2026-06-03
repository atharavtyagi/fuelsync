const User = require('../models/User');
const Pump = require('../models/Pump');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const notify = require('../utils/notifyUser');
const Shift = require('../models/Shift');
const { logAction } = require('../utils/auditLogger');

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const generateReferralCode = (name) => {
    const base = name.substring(0, 3).toUpperCase();
    const num = Math.floor(1000 + Math.random() * 9000);
    return `${base}${num}`;
};

const generateSlug = (name) => {
    const base = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
    const suffix = Math.floor(100 + Math.random() * 900);
    return `${base}-${suffix}`;
};

// ─── REGISTER PUMP (Owner creates their Pump + Account) ──────────────────────
// @route   POST /api/auth/register-pump
const registerPump = async (req, res) => {
    const {
        name, email, password,
        pumpName, companyName, themeColor, phone, address, state, pincode,
        subscriptionPlan, billingCycle,
        gstNumber, licenseNumber, dealershipType, fuelTypes, numNozzles,
        openingTime, closingTime, is24Hours
    } = req.body;

    try {
        // Check email uniqueness
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'An account with this email already exists' });
        }

        // Generate unique slug for the pump
        let slug = generateSlug(pumpName);
        let slugTaken = await Pump.findOne({ slug });
        let attempts = 0;
        while (slugTaken && attempts < 10) {
            slug = generateSlug(pumpName);
            slugTaken = await Pump.findOne({ slug });
            attempts++;
        }

        // Create pump first
        const pump = await Pump.create({
            name: pumpName,
            slug,
            ownerName: name,
            companyName: companyName || '',
            themeColor: themeColor || '#15803d',
            businessEmail: email,
            phone: phone || '',
            address: address || '',
            state: state || '',
            pincode: pincode || '',
            gstNumber: gstNumber || '',
            licenseNumber: licenseNumber || '',
            dealershipType: dealershipType || '',
            fuelTypes: fuelTypes || [],
            numNozzles: numNozzles || '',
            operatingHours: {
                opening: openingTime || '06:00',
                closing: closingTime || '22:00',
                is24Hours: is24Hours || false
            },
            subscriptionPlan: subscriptionPlan || 'Starter',
            billingCycle: billingCycle || 'monthly',
            subscriptionStatus: 'pending',
            trialEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        // Create owner user
        const referralCode = generateReferralCode(name);
        const user = await User.create({
            name,
            email,
            password,
            role: 'owner',
            pumpId: pump._id,
            referralCode,
            phone: phone || '',
            address: address || '',
        });

        // Notify super admins about the new pump registration
        try {
            const superAdmins = await User.find({ role: 'superadmin' });
            for (const sa of superAdmins) {
                await notify({
                    userId: sa._id,
                    title: 'New Pump Registered',
                    message: `Pump "${pumpName}" has completed registration on the ${subscriptionPlan || 'Starter'} plan.`,
                    type: 'info',
                    category: 'system',
                    link: '/super-admin/pumps'
                });
            }
        } catch (err) {
            console.error('Failed to notify superadmins of new pump:', err);
        }

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            pumpId: pump._id,
            pumpSlug: pump.slug,
            pumpName: pump.name,
            themeColor: pump.themeColor,
            logo: pump.logo || null,
            subscriptionPlan: pump.subscriptionPlan,
            subscriptionStatus: pump.subscriptionStatus,
            billingCycle: pump.billingCycle || 'monthly',
            token: generateToken(user._id, user.role, pump._id),
        });
    } catch (error) {
        console.error('Register pump error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ─── REGISTER CUSTOMER (under a specific pump via slug) ───────────────────────
// @route   POST /api/auth/register-customer
const registerCustomer = async (req, res) => {
    const { name, email, password, pumpSlug, referCode, phone, vehicleNumber, vehicleType } = req.body;

    try {
        // Resolve pump by slug
        const pump = await Pump.findOne({ slug: pumpSlug, isActive: true });
        if (!pump) {
            return res.status(404).json({ message: 'Pump not found. Check your registration link.' });
        }

        if (pump.subscriptionStatus === 'suspended' || pump.subscriptionStatus === 'cancelled') {
            return res.status(403).json({ message: 'This pump is currently unavailable.' });
        }

        // Check email uniqueness within pump
        const userExists = await User.findOne({ email, pumpId: pump._id });
        if (userExists) {
            return res.status(400).json({ message: 'An account with this email already exists at this pump' });
        }

        // Also check global email uniqueness to avoid JWT conflicts
        const globalExists = await User.findOne({ email });
        if (globalExists) {
            return res.status(400).json({ message: 'This email is already registered. Please login instead.' });
        }

        // Handle referral
        let referredBy = null;
        let bonusPoints = 500;
        let referralMinLiters = 0;
        let referralMinAmount = 0;
        if (referCode) {
            const normalizedCode = referCode.trim().toUpperCase();
            const referrer = await User.findOne({ referralCode: normalizedCode, pumpId: pump._id });
            if (referrer) {
                referredBy = referrer._id;
                // Retrieve settings for the pump to check referral configs
                const Settings = require('../models/Settings');
                try {
                    const settings = await Settings.findOne({ pumpId: pump._id });
                    if (settings && settings.loyalty) {
                        if (settings.loyalty.referralBonusPoints !== undefined) {
                            bonusPoints = settings.loyalty.referralBonusPoints;
                        }
                        if (settings.loyalty.referralMinLiters !== undefined) {
                            referralMinLiters = settings.loyalty.referralMinLiters;
                        }
                        if (settings.loyalty.referralMinAmount !== undefined) {
                            referralMinAmount = settings.loyalty.referralMinAmount;
                        }
                    }
                } catch (err) {
                    console.error('Failed to get pump settings for referral config:', err);
                }
            }
        }

        const referralCode = generateReferralCode(name);
        const user = await User.create({
            name,
            email,
            password,
            role: 'customer',
            pumpId: pump._id,
            phone: phone || '',
            vehicleNumber: vehicleNumber || '',
            vehicleType: vehicleType || '4-Wheeler',
            referralCode,
            referredBy,
            isReferralRewardClaimed: false
        });

        // Track and process referral reward
        if (referredBy) {
            try {
                const Referral = require('../models/Referral');
                const isPending = referralMinLiters > 0 || referralMinAmount > 0;

                // Create referral record
                await Referral.create({
                    pumpId: pump._id,
                    referrerId: referredBy,
                    referredId: user._id,
                    points: bonusPoints,
                    requiredLiters: referralMinLiters,
                    accumulatedLiters: 0,
                    requiredAmount: referralMinAmount,
                    accumulatedAmount: 0,
                    status: isPending ? 'pending' : 'completed'
                });

                if (!isPending) {
                    const referrer = await User.findById(referredBy);
                    if (referrer) {
                        referrer.points += bonusPoints;
                        await referrer.save();

                        // Mark referral reward as claimed immediately on user
                        user.isReferralRewardClaimed = true;
                        await user.save();

                        // Create transaction history entry for referrer
                        const Transaction = require('../models/Transaction');
                        await Transaction.create({
                            pumpId: pump._id,
                            userId: referredBy,
                            fuelType: 'Referral Bonus',
                            liters: 0,
                            amount: 0,
                            pointsEarned: bonusPoints,
                            date: new Date()
                        });

                        // Notify referrer immediately
                        await notify({
                            pumpId: pump._id,
                            userId: referredBy,
                            title: '🎉 Referral Bonus Earned!',
                            message: `You earned ${bonusPoints} bonus points for referring ${name}!`,
                            type: 'success',
                            category: 'points',
                            link: '/customer/transactions'
                        });
                    }
                } else {
                    // Notify referrer about pending status
                    let thresholdMsg = '';
                    if (referralMinLiters > 0 && referralMinAmount > 0) {
                        thresholdMsg = `Once they purchase at least ${referralMinLiters}L of fuel and spend ₹${referralMinAmount}`;
                    } else if (referralMinLiters > 0) {
                        thresholdMsg = `Once they purchase at least ${referralMinLiters}L of fuel`;
                    } else {
                        thresholdMsg = `Once they spend ₹${referralMinAmount}`;
                    }

                    await notify({
                        pumpId: pump._id,
                        userId: referredBy,
                        title: '⏳ Pending Referral Reward',
                        message: `You referred ${name}! ${thresholdMsg}, your ${bonusPoints} bonus points will be credited.`,
                        type: 'info',
                        category: 'points',
                        link: '/customer/transactions'
                    });
                }
            } catch (err) {
                console.error('Failed to process referral credit upon customer registration:', err);
            }
        }

        // Notify pump owner about new customer
        const owner = await User.findOne({ pumpId: pump._id, role: 'owner' });
        if (owner) {
            await notify({
                pumpId: pump._id,
                userId: owner._id,
                title: 'New Customer Joined',
                message: `${name} just registered at your pump via the join link.`,
                type: 'success',
                category: 'customer',
                link: '/customers'
            });
        }

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            pumpId: pump._id,
            pumpSlug: pump.slug,
            pumpName: pump.name,
            themeColor: pump.themeColor,
            logo: pump.logo || null,
            subscriptionPlan: pump.subscriptionPlan,
            subscriptionStatus: pump.subscriptionStatus,
            ownerName: pump.ownerName || null,
            ownerEmail: pump.businessEmail || null,
            ownerPhone: pump.phone || null,
            points: user.points,
            referralCode: user.referralCode,
            token: generateToken(user._id, user.role, pump._id),
        });
    } catch (error) {
        console.error('Register customer error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ─── REGISTER STAFF (Owner registers staff under their pump) ─────────────────
// @route   POST /api/auth/register-staff
const registerStaff = async (req, res) => {
    const { name, email, password } = req.body;
    const pumpId = req.user.pumpId;

    try {
        const pump = await Pump.findById(pumpId);
        if (!pump) {
            return res.status(404).json({ message: 'Pump not found' });
        }

        // Check staff limit based on plan
        const staffCount = await User.countDocuments({ pumpId, role: 'staff' });
        const limits = pump.getPlanLimits();
        if (limits.maxStaff !== -1 && staffCount >= limits.maxStaff) {
            return res.status(403).json({
                message: `Your ${pump.subscriptionPlan} plan allows a maximum of ${limits.maxStaff} staff members. Upgrade to add more.`
            });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'An account with this email already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: 'staff',
            pumpId,
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            pumpId,
            token: generateToken(user._id, user.role, pumpId),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── LOGIN ─────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: 'Your account has been deactivated. Contact support.' });
        }

        // Lazy generate referral code for old users
        if (!user.referralCode) {
            user.referralCode = generateReferralCode(user.name);
            await user.save();
        }

        let pumpData = null;
        if (user.pumpId) {
            pumpData = await Pump.findById(user.pumpId).select('name slug themeColor logo subscriptionPlan subscriptionStatus billingCycle isActive ownerName businessEmail phone');
        }

        let shiftLoginTime = null;
        if (user.role === 'staff') {
            try {
                // End any existing active shifts for this staff user
                await Shift.updateMany(
                    { userId: user._id, isActive: true },
                    { $set: { isActive: false, logoutTime: new Date() } }
                );

                // Create a new shift
                const newShift = await Shift.create({
                    pumpId: user.pumpId,
                    userId: user._id,
                    loginTime: new Date(),
                    isActive: true
                });
                shiftLoginTime = newShift.loginTime;
            } catch (err) {
                console.error('Failed to log shift clock-in:', err);
            }
        }

        // Write Audit Log for login
        await logAction({
            req,
            userId: user._id,
            pumpId: user.pumpId,
            action: 'LOGIN',
            details: `User ${user.name} (${user.role}) logged in.`
        });

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            pumpId: user.pumpId,
            pumpName: pumpData?.name || null,
            pumpSlug: pumpData?.slug || null,
            themeColor: pumpData?.themeColor || null,
            logo: pumpData?.logo || null,
            subscriptionPlan: pumpData?.subscriptionPlan || null,
            subscriptionStatus: pumpData?.subscriptionStatus || null,
            billingCycle: pumpData?.billingCycle || 'monthly',
            ownerName: pumpData?.ownerName || null,
            ownerEmail: pumpData?.businessEmail || null,
            ownerPhone: pumpData?.phone || null,
            points: user.points,
            referralCode: user.referralCode,
            token: generateToken(user._id, user.role, user.pumpId),
            shiftLoginTime: shiftLoginTime || null,
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ─── GET PUMP BY SLUG (Public - for customer registration page) ───────────────
// @route   GET /api/auth/pump-info/:slug
const getPumpBySlug = async (req, res) => {
    try {
        const pump = await Pump.findOne({ slug: req.params.slug, isActive: true })
            .select('name slug logo themeColor address');

        if (!pump) {
            return res.status(404).json({ message: 'Pump not found' });
        }

        res.json(pump);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
// @route   POST /api/auth/forgotpassword
const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

        console.log('RESET URL:', resetUrl);

        const message = `You requested a password reset for your FuelSync account.\n\nReset link: ${resetUrl}\n\nThis link expires in 10 minutes.`;

        try {
            await sendEmail({
                email: user.email,
                subject: 'FuelSync Password Reset',
                message
            });
            res.status(200).json({ success: true, data: 'Password reset email sent' });
        } catch (error) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(500).json({ message: 'Email could not be sent' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
// @route   PUT /api/auth/resetpassword/:resettoken
const resetPassword = async (req, res) => {
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.params.resettoken)
        .digest('hex');

    try {
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        res.status(200).json({
            success: true,
            token: generateToken(user._id, user.role, user.pumpId),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @route   POST /api/auth/logout
const logoutUser = async (req, res) => {
    try {
        if (req.user && req.user.role === 'staff') {
            await Shift.updateMany(
                { userId: req.user._id, isActive: true },
                { $set: { isActive: false, logoutTime: new Date() } }
            );
        }
        if (req.user) {
            await logAction({
                req,
                action: 'LOGOUT',
                details: `User ${req.user.name} (${req.user.role}) logged out.`
            });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerPump,
    registerCustomer,
    registerStaff,
    loginUser,
    logoutUser,
    getPumpBySlug,
    forgotPassword,
    resetPassword
};
