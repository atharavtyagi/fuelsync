const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('./models/User');
const Redemption = require('./models/Redemption');
require('dotenv').config();

async function run() {
    try {
        console.log("Connecting DB...");
        await mongoose.connect(process.env.MONGO_URI);

        const user = await User.findOne({ email: /atharav@gmail.com/i });
        if (!user) {
            console.log("User not found");
            return;
        }

        // Generate Token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        console.log(`User: ${user.name}, ID: ${user._id}`);

        // Check DB directly first
        const dbRedemptions = await Redemption.find({ userId: user._id });
        console.log(`DB has ${dbRedemptions.length} redemptions.`);
        dbRedemptions.forEach(r => {
            console.log(`- Status: '${r.status}', Remaining: ${r.remainingAmount}, Points: ${r.points}`);
        });

        // Call API
        try {
            console.log("Calling API...");
            const res = await axios.get(`http://localhost:5000/api/rewards/available/${user._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("API Response:", JSON.stringify(res.data, null, 2));
        } catch (apiErr) {
            console.error("API Call failed:", apiErr.message);
            if (apiErr.response) {
                console.error("Status:", apiErr.response.status);
                console.error("Data:", apiErr.response.data);
            }
        }

    } catch (e) {
        console.error(e);
    } finally {
        mongoose.disconnect();
    }
}
run();
