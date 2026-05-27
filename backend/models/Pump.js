const mongoose = require('mongoose');

const pumpSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
    },
    ownerName: { type: String, required: true },
    companyName: { type: String, trim: true },
    businessEmail: { type: String, required: true },
    phone: { type: String },
    address: { type: String },
    state: { type: String },
    pincode: { type: String },
    // Business/regulatory info
    gstNumber: { type: String, trim: true, uppercase: true },
    licenseNumber: { type: String, trim: true },
    dealershipType: { type: String },
    fuelTypes: [{ type: String, enum: ['Petrol', 'Premium Petrol', 'Diesel', 'CNG', 'LPG', 'EV Charging'] }],
    numNozzles: { type: String },
    operatingHours: {
        opening: { type: String, default: '06:00' },
        closing: { type: String, default: '22:00' },
        is24Hours: { type: Boolean, default: false }
    },
    logo: { type: String },
    themeColor: { type: String, default: '#f97316' }, // Default orange
    subscriptionPlan: {
        type: String,
        enum: ['Starter', 'Standard', 'Enterprise'],
        default: 'Starter'
    },
    subscriptionStatus: {
        type: String,
        enum: ['active', 'trial', 'suspended', 'cancelled'],
        default: 'trial'
    },
    billingCycle: {
        type: String,
        enum: ['monthly', 'yearly'],
        default: 'monthly'
    },
    trialEndDate: { type: Date, default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    renewalDate: { type: Date },
    isActive: { type: Boolean, default: true },
    // Plan limits
    maxStaff: { type: Number, default: 2 },
    maxCustomers: { type: Number, default: 100 },
}, {
    timestamps: true
});

// Auto-generate slug from name if not provided
pumpSchema.statics.generateSlug = function (name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
};

// Plan limits helper
pumpSchema.methods.getPlanLimits = function () {
    const limits = {
        Starter: { maxStaff: 2, maxCustomers: 100, features: ['basic_analytics', 'transactions', 'loyalty'] },
        Standard: { maxStaff: 10, maxCustomers: 500, features: ['analytics', 'transactions', 'loyalty', 'promotions', 'feedback'] },
        Enterprise: { maxStaff: -1, maxCustomers: -1, features: ['all'] }
    };
    return limits[this.subscriptionPlan] || limits.Starter;
};

module.exports = mongoose.model('Pump', pumpSchema);
