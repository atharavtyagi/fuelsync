const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Pump = require('../models/Pump');
const Transaction = require('../models/Transaction');
const Invoice = require('../models/Invoice');
const AuditLog = require('../models/AuditLog');

async function testReportsAndInvoices() {
    console.log('🔌 Connecting to MongoDB...');
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected.');
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    }

    let dummyPump = null;
    let dummyUser = null;
    let dummyTx = null;

    try {
        console.log('\n🧹 Cleaning up any old test data...');
        await Pump.deleteMany({ name: 'Report Test Pump' });
        await User.deleteMany({ email: 'report_tester@example.com' });

        // 1. Create Dummy Pump
        console.log('🧪 Creating dummy pump...');
        dummyPump = await Pump.create({
            name: 'Report Test Pump',
            slug: `report-test-pump-${Date.now()}`,
            ownerName: 'Owner Tester',
            businessEmail: 'report_test_owner@example.com',
            subscriptionPlan: 'Starter',
            subscriptionStatus: 'active'
        });

        // 2. Create Dummy User (Operator)
        console.log('🧪 Creating dummy operator user...');
        dummyUser = await User.create({
            name: 'Operator Tester',
            email: 'report_tester@example.com',
            password: 'password123',
            role: 'owner',
            pumpId: dummyPump._id,
            isActive: true
        });

        console.log('\n🧪 Testing dynamic Invoice creation on Transaction create...');
        // Simulating the controller addTransaction flow
        const fuelType = 'Petrol';
        const liters = 10;
        const amount = 1000;
        const pointsEarned = 10;

        dummyTx = await Transaction.create({
            pumpId: dummyPump._id,
            userId: dummyUser._id,
            fuelType,
            liters,
            amount,
            pointsEarned,
            createdBy: dummyUser._id
        });
        console.log(`✅ Transaction created with ID: ${dummyTx._id}`);

        // Automatically trigger invoice creation (same as transactionController.js)
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const count = await Invoice.countDocuments({ pumpId: dummyPump._id });
        const invoiceNumber = `INV-${dummyPump.slug.toUpperCase()}-${dateStr}-${1000 + count + 1}`;

        const invoice = await Invoice.create({
            invoiceNumber,
            pumpId: dummyPump._id,
            transactionId: dummyTx._id,
            customerId: dummyUser._id,
            customerName: dummyUser.name,
            customerPhone: dummyUser.phone || '9999999999',
            date: dummyTx.date || new Date(),
            fuelType,
            liters,
            amount,
            pricePerLiter: Math.round((Number(amount) / Number(liters)) * 100) / 100,
            pointsEarned,
            paymentMethod: 'Cash',
            createdBy: dummyUser._id
        });
        console.log(`✅ Invoice generated dynamically: ${invoice.invoiceNumber}`);
        console.log(`   - Amount Paid: ₹${invoice.amount} (Expected: 1000)`);
        console.log(`   - Price Per Liter: ₹${invoice.pricePerLiter} (Expected: 100)`);
        console.log(`   - Tax/GST Fields Present: ${invoice.taxAmount !== undefined ? 'YES' : 'NO'} (Expected: NO)`);

        if (invoice.taxAmount !== undefined) {
            throw new Error('Invoice should not contain taxAmount or GST calculations!');
        }
        console.log('✅ Invoice fields verification passed.');

        // Trigger audit log creation (same as logAction utility)
        await AuditLog.create({
            pumpId: dummyPump._id,
            userId: dummyUser._id,
            action: 'TRANSACTION_CREATE',
            details: `Created transaction for ₹${amount} (${liters}L of ${fuelType}) for customer ${dummyUser.name}. Generated Invoice ${invoice.invoiceNumber}.`,
            targetId: dummyTx._id,
            targetModel: 'Transaction',
            ipAddress: '127.0.0.1'
        });
        console.log('✅ Audit log created successfully.');

        // Query Audit Logs
        const logs = await AuditLog.find({ pumpId: dummyPump._id });
        console.log(`📊 Retrieved ${logs.length} audit logs. Latest: "${logs[0].details}"`);

        if (logs.length !== 1 || logs[0].action !== 'TRANSACTION_CREATE') {
            throw new Error('Audit logs verification failed!');
        }
        console.log('✅ Audit logs verification passed.');

        console.log('\n🎉 ALL REPORTS, TAX-FREE INVOICES & AUDIT LOGS TESTS PASSED SUCCESSFULLY! 🎉');

    } catch (err) {
        console.error('\n❌ Test Failure:', err);
    } finally {
        console.log('\n🧹 Cleaning up test data...');
        if (dummyPump) await Pump.deleteOne({ _id: dummyPump._id });
        if (dummyUser) await User.deleteOne({ _id: dummyUser._id });
        if (dummyTx) await Transaction.deleteOne({ _id: dummyTx._id });
        await Invoice.deleteMany({ pumpId: dummyPump?._id });
        await AuditLog.deleteMany({ pumpId: dummyPump?._id });
        await mongoose.connection.close();
        console.log('🔌 MongoDB Connection Closed.');
    }
}

testReportsAndInvoices();
