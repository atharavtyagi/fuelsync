const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const Pump = require('../models/Pump');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

async function checkAnalytics() {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected.');

    const pumps = await Pump.find();
    console.log(`\nFound ${pumps.length} pumps in the DB:`);
    for (const p of pumps) {
        console.log(`- Slug: ${p.slug}, Name: ${p.name}`);
    }

    const txCount = await Transaction.countDocuments();
    console.log(`\nTotal Transactions in DB: ${txCount}`);

    // Print dates of first 5 and last 5 transactions
    if (txCount > 0) {
        const firstTxs = await Transaction.find().sort({ date: 1 }).limit(3);
        console.log('\nFirst 3 Transactions by Date:');
        firstTxs.forEach(t => console.log(`  - Date: ${t.date}, Amount: ${t.amount}, PumpId: ${t.pumpId}`));

        const lastTxs = await Transaction.find().sort({ date: -1 }).limit(3);
        console.log('Last 3 Transactions by Date:');
        lastTxs.forEach(t => console.log(`  - Date: ${t.date}, Amount: ${t.amount}, PumpId: ${t.pumpId}`));
    }

    // Run the trend calculations for the first pump
    if (pumps.length > 0) {
        const pump = pumps[0];
        console.log(`\n📊 Running calculations for: ${pump.name} (${pump._id})`);

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const startOfToday = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate());
        const currentWeekStart = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);
        const priorWeekStart = new Date(startOfToday.getTime() - 13 * 24 * 60 * 60 * 1000);

        console.log(`  Today Start: ${todayStart}`);
        console.log(`  Current Week Start: ${currentWeekStart}`);
        console.log(`  Prior Week Start: ${priorWeekStart}`);

        const currentWeekSalesAgg = await Transaction.aggregate([
            { $match: { pumpId: pump._id, date: { $gte: currentWeekStart } } },
            { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
        ]);
        const currentWeekSales = currentWeekSalesAgg[0]?.total || 0;
        const currentWeekTxCount = currentWeekSalesAgg[0]?.count || 0;

        const priorWeekSalesAgg = await Transaction.aggregate([
            { $match: { pumpId: pump._id, date: { $gte: priorWeekStart, $lt: currentWeekStart } } },
            { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
        ]);
        const priorWeekSales = priorWeekSalesAgg[0]?.total || 0;
        const priorWeekTxCount = priorWeekSalesAgg[0]?.count || 0;

        console.log(`\n  Current Week Sales: ${currentWeekSales} (tx count: ${currentWeekTxCount})`);
        console.log(`  Prior Week Sales: ${priorWeekSales} (tx count: ${priorWeekTxCount})`);

        let revenueTrend = 0;
        if (priorWeekSales > 0) {
            revenueTrend = Math.round(((currentWeekSales - priorWeekSales) / priorWeekSales) * 100);
        } else if (currentWeekSales > 0) {
            revenueTrend = 100;
        }
        console.log(`  Calculated Revenue Trend: ${revenueTrend}%`);
    }

    await mongoose.connection.close();
    console.log('\n🔌 DB Closed.');
}

checkAnalytics();
