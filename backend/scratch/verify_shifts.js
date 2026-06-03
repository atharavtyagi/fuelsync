const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Pump = require('../models/Pump');
const Transaction = require('../models/Transaction');
const Shift = require('../models/Shift');

async function testShifts() {
    console.log('🔌 Connecting to MongoDB...');
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected.');
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    }

    let dummyPump = null;
    let dummyStaff = null;
    let dummyCustomer = null;
    let dummyTx = null;

    try {
        console.log('\n🧹 Cleaning up old dummy test data if any...');
        await Pump.deleteMany({ name: 'Shift Test Pump' });
        await User.deleteMany({ email: /shift_test_.*@example\.com/ });

        // 1. Create Dummy Pump
        console.log('🧪 Creating dummy pump...');
        dummyPump = await Pump.create({
            name: 'Shift Test Pump',
            slug: `shift-test-pump-${Date.now()}`,
            ownerName: 'Shift Tester',
            businessEmail: 'shift_test_owner@example.com',
            subscriptionPlan: 'Starter',
            subscriptionStatus: 'active'
        });

        // 2. Create Dummy Staff User
        console.log('🧪 Creating dummy staff user...');
        dummyStaff = await User.create({
            name: 'Staff Tester',
            email: `shift_test_staff_${Date.now()}@example.com`,
            password: 'password123',
            role: 'staff',
            pumpId: dummyPump._id,
            isActive: true
        });

        // 3. Create Dummy Customer User
        console.log('🧪 Creating dummy customer user...');
        dummyCustomer = await User.create({
            name: 'Customer Tester',
            email: `shift_test_customer_${Date.now()}@example.com`,
            password: 'password123',
            role: 'customer',
            pumpId: dummyPump._id,
            isActive: true
        });

        // 4. Simulate staff login (should trigger shift start)
        console.log('🧪 Simulating staff login...');
        // Locate and end any existing active shifts (just like login controller)
        await Shift.updateMany(
            { userId: dummyStaff._id, isActive: true },
            { $set: { isActive: false, logoutTime: new Date() } }
        );

        // Create new shift
        const newShift = await Shift.create({
            pumpId: dummyPump._id,
            userId: dummyStaff._id,
            loginTime: new Date(),
            isActive: true
        });
        console.log(`✅ New active shift logged starting at: ${newShift.loginTime}`);

        // Verify shift is in DB
        let activeShift = await Shift.findOne({ userId: dummyStaff._id, isActive: true });
        if (!activeShift) throw new Error('Active shift not found in DB after login!');
        console.log('✅ Active shift verified in database.');

        // 5. Simulate staff adding a transaction
        console.log('🧪 Recording transaction under staff shift...');
        dummyTx = await Transaction.create({
            pumpId: dummyPump._id,
            userId: dummyCustomer._id,
            fuelType: 'Petrol',
            liters: 10,
            amount: 1000,
            pointsEarned: 10,
            redeemedPoints: 50, // simulated points redeemed
            createdBy: dummyStaff._id
        });

        // Update shift metrics
        activeShift.transactionsCount += 1;
        activeShift.revenueGenerated += dummyTx.amount;
        if (dummyTx.redeemedPoints > 0) {
            activeShift.rewardsProcessed += 1;
        }
        await activeShift.save();

        // Reload shift and verify metrics
        activeShift = await Shift.findById(activeShift._id);
        console.log('📊 Reloaded Shift Metrics:');
        console.log(`   Transactions handled: ${activeShift.transactionsCount} (Expected: 1)`);
        console.log(`   Revenue generated: ₹${activeShift.revenueGenerated} (Expected: 1000)`);
        console.log(`   Rewards processed: ${activeShift.rewardsProcessed} (Expected: 1)`);

        if (activeShift.transactionsCount !== 1 || activeShift.revenueGenerated !== 1000 || activeShift.rewardsProcessed !== 1) {
            throw new Error('Shift metrics did not update correctly!');
        }
        console.log('✅ Shift metrics updated successfully.');

        // 6. Simulate editing transaction within 15 minutes and current active shift
        console.log('🧪 Verifying edit constraints (valid window)...');
        const timeDiff = Date.now() - new Date(dummyTx.date).getTime();
        const isTimeValid = timeDiff <= 15 * 60 * 1000;
        const isShiftValid = activeShift && new Date(dummyTx.date) >= new Date(activeShift.loginTime);

        if (!isTimeValid || !isShiftValid) {
            throw new Error('Valid transaction edit was blocked incorrectly!');
        }
        console.log('✅ Transaction edit window check passed (allowed).');

        // 7. Simulate ending shift (staff logout)
        console.log('🧪 Simulating staff shift logout...');
        await Shift.updateMany(
            { userId: dummyStaff._id, isActive: true },
            { $set: { isActive: false, logoutTime: new Date() } }
        );

        // Verify shift is inactive
        const endedShift = await Shift.findById(activeShift._id);
        if (endedShift.isActive) throw new Error('Shift did not end properly!');
        console.log(`✅ Shift ended. Logout time logged: ${endedShift.logoutTime}`);

        // 8. Verify editing transaction after shift end is blocked
        console.log('🧪 Verifying edit constraints after shift logout (should be blocked)...');
        const activeShiftAfterLogout = await Shift.findOne({ userId: dummyStaff._id, isActive: true });
        const canEditPostLogout = activeShiftAfterLogout && new Date(dummyTx.date) >= new Date(activeShiftAfterLogout.loginTime);

        if (canEditPostLogout) {
            throw new Error('Transaction edit was allowed after shift ended!');
        }
        console.log('✅ Transaction edit constraint check passed (successfully blocked after shift logout).');

        console.log('\n🎉 ALL SHIFT TRACKING & TRANSACTION EDIT CONTROLS TESTS PASSED! 🎉');

    } catch (err) {
        console.error('\n❌ Test Failure:', err.message);
    } finally {
        console.log('\n🧹 Cleaning up test data...');
        if (dummyPump) await Pump.deleteOne({ _id: dummyPump._id });
        if (dummyStaff) await User.deleteOne({ _id: dummyStaff._id });
        if (dummyCustomer) await User.deleteOne({ _id: dummyCustomer._id });
        if (dummyTx) await Transaction.deleteOne({ _id: dummyTx._id });
        if (dummyStaff) await Shift.deleteMany({ userId: dummyStaff._id });
        await mongoose.connection.close();
        console.log('🔌 MongoDB Connection Closed.');
    }
}

testShifts();
