const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Transaction = require('./backend/models/Transaction');

dotenv.config({ path: './backend/.env' });

const debugAnalytics = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // 1. Fetch all transactions to see what's there
        const allTransactions = await Transaction.find().sort({ createdAt: -1 });
        console.log(`Total Transactions: ${allTransactions.length}`);

        if (allTransactions.length > 0) {
            console.log('Most Recent Transaction:', JSON.stringify(allTransactions[0], null, 2));
            console.log('Recent Transaction CreatedAt:', allTransactions[0].createdAt);
        }

        // 2. Simulate "Today" Logic
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        console.log('Querying for Date >=', todayStart);

        const count = await Transaction.countDocuments({
            createdAt: { $gte: todayStart }
        });

        console.log(`Count Found: ${count}`);

        // 3. Check UTC issues
        const todayUTC = new Date();
        todayUTC.setUTCHours(0, 0, 0, 0);
        console.log('Querying for UTC Date >=', todayUTC);
        const countUTC = await Transaction.countDocuments({
            createdAt: { $gte: todayUTC }
        });
        console.log(`Count Found (UTC): ${countUTC}`);

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

debugAnalytics();
