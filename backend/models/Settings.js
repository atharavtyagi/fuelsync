const mongoose = require('mongoose');

const settingsSchema = mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        unique: true,
        index: true
    },
    general: {
        appName: { type: String, default: 'FuelSync' },
        currency: { type: String, default: '₹' },
        pointsPerUnit: { type: Number, default: 1 },
        timezone: { type: String, default: 'Asia/Kolkata (IST)' },
        dailyRevenueGoal: { type: Number, default: 10000 }
    },
    branding: {
        businessName: { type: String, default: '' },
        logo: { type: String, default: '' },
        themeColor: { type: String, default: '#15803d' },
        tagline: { type: String, default: '' }
    },
    security: {
        require2FA: { type: Boolean, default: false },
        passwordExpiryDays: { type: Number, default: 90 },
        sessionTimeoutMins: { type: Number, default: 30 }
    },
    notifications: {
        emailAlerts: { type: Boolean, default: true },
        mobilePush: { type: Boolean, default: true },
        adminDigests: { type: Boolean, default: true }
    },
    // Loyalty / Points configuration
    loyalty: {
        // Master switch — if false, no points earned on any transaction
        enabled: { type: Boolean, default: true },
        // Which fuel types earn points. Empty array = ALL fuel types earn points.
        eligibleFuelTypes: { type: [String], default: [] },
        // Points per ₹ unit (mirrors general.pointsPerUnit for quick access)
        pointsPerUnit: { type: Number, default: 100 },
        // Fuel-specific rates (points per ₹100 spent)
        fuelRates: {
            type: Map,
            of: Number,
            default: {}
        },
        // Points calculation mode: 'currency' or 'volume'
        pointsSystemType: {
            type: String,
            enum: ['currency', 'volume'],
            default: 'currency'
        },
        // Points per Litre (volume system)
        pointsPerLitre: {
            type: Number,
            default: 1
        },
        // Fuel-specific rates per Litre (volume system)
        fuelRatesVolume: {
            type: Map,
            of: Number,
            default: {}
        },
        referralBonusPoints: {
            type: Number,
            default: 500
        },
        referralMinLiters: {
            type: Number,
            default: 0
        },
        referralMinAmount: {
            type: Number,
            default: 0
        }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Settings', settingsSchema);
