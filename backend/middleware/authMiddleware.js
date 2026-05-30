const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Pump = require('../models/Pump');

/**
 * Protect middleware: verifies JWT and attaches user + pumpId to req
 */
const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                return res.status(401).json({ message: 'User not found' });
            }

            // Attach pumpId from JWT (more reliable than DB lookup on every request)
            req.user.pumpId = decoded.pumpId || req.user.pumpId;

            return next();
        } catch (error) {
            console.error('Auth error:', error.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    return res.status(401).json({ message: 'Not authorized, no token' });
};

/**
 * Role-based access control middleware
 * Usage: requireRoles('owner', 'staff')
 */
const requireRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}`
            });
        }
        next();
    };
};

/**
 * Super Admin only middleware
 */
const superAdminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        return next();
    }
    return res.status(403).json({ message: 'Super Admin access required' });
};

/**
 * Check that pump subscription is active (not suspended/cancelled/expired/pending)
 */
const checkSubscription = async (req, res, next) => {
    // Superadmin bypasses subscription check
    if (req.user && req.user.role === 'superadmin') return next();

    try {
        const pumpId = req.user?.pumpId;
        if (!pumpId) {
            return res.status(403).json({ message: 'No pump associated with this account' });
        }

        const pump = await Pump.findById(pumpId);
        if (!pump) {
            return res.status(404).json({ message: 'Pump not found' });
        }

        const isOwner = req.user.role === 'owner';

        // 1. Pending Approval Check
        if (pump.subscriptionStatus === 'pending') {
            return res.status(403).json({
                status: 'pending_approval',
                message: 'Your petrol pump registration is pending approval from the administrator. Please wait while we verify your details.'
            });
        }

        // 2. Suspended Check
        if (!pump.isActive || pump.subscriptionStatus === 'suspended') {
            return res.status(403).json({
                status: 'suspended',
                message: isOwner 
                    ? 'Your pump account has been suspended. Please contact support.' 
                    : 'The subscription for this petrol pump has been suspended. Please contact the pump owner.'
            });
        }

        // 3. Cancelled Check
        if (pump.subscriptionStatus === 'cancelled') {
            return res.status(403).json({
                status: 'cancelled',
                message: isOwner 
                    ? 'Your subscription has been cancelled. Please renew to continue.' 
                    : 'The subscription for this petrol pump has been cancelled. Please contact the pump owner.'
            });
        }

        // 4. Trial Expiry Check
        if (pump.subscriptionStatus === 'trial') {
            const now = new Date();
            if (pump.trialEndDate && now > new Date(pump.trialEndDate)) {
                return res.status(403).json({
                    status: 'trial_expired',
                    message: isOwner 
                        ? 'Your free trial has ended. Please contact the administrator to activate your subscription.' 
                        : 'The subscription for this petrol pump has expired. Please contact the pump owner.'
                });
            }
        }

        // Attach pump to request for downstream use
        req.pump = pump;
        next();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Legacy admin middleware alias (backwards compatibility)
 */
const admin = requireRoles('owner', 'superadmin');

module.exports = { protect, requireRoles, superAdminOnly, checkSubscription, admin };
