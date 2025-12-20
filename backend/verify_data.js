const mongoose = require('mongoose');
const Redemption = require('./models/Redemption');
const User = require('./models/User');
require('dotenv').config();

async function run() {
    try {
        console.log("Connecting...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected");

        const user = await User.findOne({ name: /Atharav/i });
        if (!user) {
            console.log("User not found");
        } else {
            console.log(`User: ${user.name} (${user.email}), Points: ${user.points}`);
            const records = await Redemption.find({ userId: user._id });

            console.log(`Found ${records.length} redemptions.`);
            records.forEach(r => {
                console.log(`- ID: ${r._id}`);
                console.log(`  Status: ${r.status}`);
                console.log(`  Points: ${r.points}`);
                console.log(`  Remaining: ${r.remainingAmount} (${typeof r.remainingAmount})`);

                // Check if it's strictly undefined in the document (not just mongoose default)
                console.log(`  Raw Remaining: ${r._doc ? r._doc.remainingAmount : 'unknown'}`);
            });
        }
    } catch (e) {
        console.error(e);
    } finally {
        mongoose.disconnect();
    }
}
run();
