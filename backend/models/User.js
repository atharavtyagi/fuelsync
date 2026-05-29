const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['superadmin', 'owner', 'staff', 'customer'],
        default: 'customer'
    },
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        // Required for all except superadmin (validated in controller)
        index: true
    },
    points: { type: Number, default: 0 },
    phone: { type: String },
    vehicleNumber: { type: String, trim: true, uppercase: true },
    vehicleType: {
        type: String,
        enum: ['2-Wheeler', '4-Wheeler', 'Commercial', 'Other'],
        default: '4-Wheeler'
    },
    address: { type: String },
    bio: { type: String },
    avatar: { type: String },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isReferralRewardClaimed: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    createdAt: { type: Date, default: Date.now },
}, {
    timestamps: true
});

// Compound index for pump-scoped user queries
userSchema.index({ pumpId: 1, role: 1 });
userSchema.index({ pumpId: 1, email: 1 });

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash password token
userSchema.methods.getResetPasswordToken = function () {
    const resetToken = crypto.randomBytes(20).toString('hex');

    this.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    return resetToken;
};

module.exports = mongoose.model('User', userSchema);
