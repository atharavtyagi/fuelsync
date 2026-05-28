const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const Pump = require('../models/Pump');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const FuelPrice = require('../models/FuelPrice');
const Promotion = require('../models/Promotion');
const Notification = require('../models/Notification');
const Settings = require('../models/Settings');
const Feedback = require('../models/Feedback');
const PlatformFeedback = require('../models/PlatformFeedback');
const ProfileChangeRequest = require('../models/ProfileChangeRequest');
const Redemption = require('../models/Redemption');

const MONGO_URI = process.env.MONGO_URI;

async function clearDatabase() {
    try {
        if (!MONGO_URI) {
            throw new Error('MONGO_URI is not defined in environment variables');
        }

        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB\n');
        console.log('🗑️ Starting database cleanup...\n');

        // Delete all pump and related records
        const pumpRes = await Pump.deleteMany({});
        console.log(`🧹 Deleted ${pumpRes.deletedCount} pumps.`);

        const txRes = await Transaction.deleteMany({});
        console.log(`🧹 Deleted ${txRes.deletedCount} transactions.`);

        const priceRes = await FuelPrice.deleteMany({});
        console.log(`🧹 Deleted ${priceRes.deletedCount} fuel prices.`);

        const promoRes = await Promotion.deleteMany({});
        console.log(`🧹 Deleted ${promoRes.deletedCount} promotions.`);

        const notifRes = await Notification.deleteMany({});
        console.log(`🧹 Deleted ${notifRes.deletedCount} notifications.`);

        const settingsRes = await Settings.deleteMany({});
        console.log(`🧹 Deleted ${settingsRes.deletedCount} settings.`);

        const feedbackRes = await Feedback.deleteMany({});
        console.log(`🧹 Deleted ${feedbackRes.deletedCount} pump feedback.`);

        const platformFeedbackRes = await PlatformFeedback.deleteMany({});
        console.log(`🧹 Deleted ${platformFeedbackRes.deletedCount} platform feedback.`);

        const profileReqRes = await ProfileChangeRequest.deleteMany({});
        console.log(`🧹 Deleted ${profileReqRes.deletedCount} profile change requests.`);

        const redemptionRes = await Redemption.deleteMany({});
        console.log(`🧹 Deleted ${redemptionRes.deletedCount} redemptions.`);

        // Delete all users EXCEPT superadmins
        const userRes = await User.deleteMany({ role: { $ne: 'superadmin' } });
        console.log(`🧹 Deleted ${userRes.deletedCount} users (owners, staff, customers).`);

        console.log('\n✨ Database successfully cleared! Only Super Admin accounts remain.');

    } catch (error) {
        console.error('❌ Cleanup failed:', error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

clearDatabase();
