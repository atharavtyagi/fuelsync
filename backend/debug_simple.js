const mongoose = require('mongoose');
// Hardcoded paths to avoid resolution issues
const Redemption = require('./models/Redemption');
const User = require('./models/User');

// Hardcoded URI to verify connection (or read from .env manually if needed)
// Assuming we can read .env
require('dotenv').config({ path: './backend/.env' });

async function run() {
    try {
        if (!process.env.MONGO_URI) {
            console.log("No MONGO_URI found in ./backend/.env");
            return;
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log("DB Connected");

        const user = await User.findOne({ email: /atharav@gmail.com/i });
        if (!user) {
            console.log("User atharav@gmail.com not found");
            return;
        }
        console.log(`User ID: ${user._id}, Points: ${user.points}`);

        const records = await Redemption.find({ userId: user._id });
        console.log("Redemptions found:", records.length);
        console.log(JSON.stringify(records, null, 2));

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
