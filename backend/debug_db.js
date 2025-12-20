const mongoose = require('mongoose');
const User = require('./backend/models/User'); // Adjust path as needed
// Note: Running from root, so path should be backend/models/User if running from root.

const MONGO_URI = 'mongodb://localhost:27017/fuelsync';

async function checkUsers() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Find last 5 users
        const users = await User.find().sort({ createdAt: -1 }).limit(5);

        console.log('--- Recent Users ---');
        users.forEach(u => {
            console.log(`User: ${u.name} (${u.email})`);
            console.log(`   ID: ${u._id}`);
            console.log(`   RefCode: ${u.referralCode}`);
            console.log(`   ReferredBy: ${u.referredBy}`);
            console.log(`   Role: ${u.role}`);
            console.log('-------------------');
        });

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkUsers();
