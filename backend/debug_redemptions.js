const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

const User = require(path.join(__dirname, 'backend', 'models', 'User'));
const Redemption = require(path.join(__dirname, 'backend', 'models', 'Redemption'));

async function check() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected.");

        // Find user
        const user = await User.findOne({ name: /Atharav/i });
        if (!user) {
            console.log("User 'Atharav' not found.");
            const users = await User.find({}, 'name email');
            console.log("Available users:", users.map(u => `${u.name} (${u.email})`).join(', '));
            return;
        }
        console.log(`Found User: ${user.name} (${user._id})`);

        // Find Redemptions
        const redemptions = await Redemption.find({ userId: user._id });
        console.log(`Found ${redemptions.length} redemptions for user.`);
        console.log(JSON.stringify(redemptions, null, 2));

    } catch (e) {
        console.error(e);
    } finally {
        mongoose.disconnect();
    }
}

check();
