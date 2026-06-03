const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Referral = require('../models/Referral');
const Settings = require('../models/Settings');
const Transaction = require('../models/Transaction');

async function runFix() {
    console.log('🔌 Connecting to MongoDB...');
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected.');
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    }

    try {
        // Find all users with a referredBy relation
        const users = await User.find({ referredBy: { $ne: null } });
        console.log(`🔍 Found ${users.length} users with a referredBy value.`);

        for (const user of users) {
            const hasRef = await Referral.findOne({ referredId: user._id });
            if (hasRef) {
                console.log(`   - User: ${user.name} (${user.email}) already has a Referral record.`);
                continue;
            }

            console.log(`⚠️ User: ${user.name} (${user.email}) is referred by ${user.referredBy} but HAS NO Referral record!`);

            // Find referrer
            const referrer = await User.findById(user.referredBy);
            if (!referrer) {
                console.log(`     ❌ Referrer ${user.referredBy} does not exist in DB.`);
                continue;
            }

            // Find pump settings
            const settings = await Settings.findOne({ pumpId: user.pumpId });
            let bonusPoints = 500;
            let reqLiters = 0;
            let reqAmount = 0;
            if (settings && settings.loyalty) {
                if (settings.loyalty.referralBonusPoints !== undefined) bonusPoints = settings.loyalty.referralBonusPoints;
                if (settings.loyalty.referralMinLiters !== undefined) reqLiters = settings.loyalty.referralMinLiters;
                if (settings.loyalty.referralMinAmount !== undefined) reqAmount = settings.loyalty.referralMinAmount;
            }

            // Calculate accumulated liters and amount from transactions
            const txs = await Transaction.find({ userId: user._id, pumpId: user.pumpId });
            let accumulatedLiters = 0;
            let accumulatedAmount = 0;
            for (const tx of txs) {
                accumulatedLiters += Number(tx.liters || 0);
                accumulatedAmount += Number(tx.amount || 0);
            }

            const meetsLiters = reqLiters <= 0 || accumulatedLiters >= reqLiters;
            const meetsAmount = reqAmount <= 0 || accumulatedAmount >= reqAmount;
            
            let status = 'pending';
            if (user.isReferralRewardClaimed) {
                // If it was already marked claimed on the user, keep it completed to avoid double-crediting
                status = 'completed';
            } else if (meetsLiters && meetsAmount) {
                status = 'completed';
            }

            console.log(`     Creating Referral record for ${user.name}:`);
            console.log(`       - Referrer: ${referrer.name} (${referrer.email})`);
            console.log(`       - Target Liters: ${reqLiters}L (Accumulated: ${accumulatedLiters}L)`);
            console.log(`       - Target Amount: ₹${reqAmount} (Accumulated: ₹${accumulatedAmount})`);
            console.log(`       - Calculated Status: ${status}`);

            await Referral.create({
                pumpId: user.pumpId,
                referrerId: user.referredBy,
                referredId: user._id,
                points: bonusPoints,
                requiredLiters: reqLiters,
                accumulatedLiters,
                requiredAmount: reqAmount,
                accumulatedAmount,
                status
            });

            // If the status became completed here and it wasn't claimed before, credit points now
            if (status === 'completed' && !user.isReferralRewardClaimed) {
                referrer.points += bonusPoints;
                await referrer.save();

                await Transaction.create({
                    pumpId: user.pumpId,
                    userId: referrer._id,
                    fuelType: 'Referral Bonus',
                    liters: 0,
                    amount: 0,
                    pointsEarned: bonusPoints,
                    date: new Date()
                });
                console.log(`     🎉 Credited ${bonusPoints} pts to referrer ${referrer.name}.`);
            }

            user.isReferralRewardClaimed = true;
            await user.save();
            console.log(`     ✅ Referral record created and user.isReferralRewardClaimed set to true.`);
        }

        console.log('\n🎉 Referral recovery and fix completed!');
    } catch (err) {
        console.error('❌ Error during fix execution:', err);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 MongoDB Connection Closed.');
    }
}

runFix();
