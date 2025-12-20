const mongoose = require('mongoose');
const Redemption = require('./models/Redemption');
const User = require('./models/User');
require('dotenv').config(); // Should pick up .env in same dir

async function run() {
    try {
        console.log("Connecting...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected");

        const user = await User.findOne({ email: /atharav@gmail.com/i });
        if (!user) {
            console.log("User not found");
        } else {
            console.log(`User: ${user.name} (${user.email})`);
            const records = await Redemption.find({ userId: user._id });
            console.log("Redemptions:");
            console.log(JSON.stringify(records, null, 2));
        }
    } catch (e) {
        console.error(e);
    } finally {
        mongoose.disconnect();
    }
}
run();
