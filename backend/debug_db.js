const mongoose = require('mongoose');
const Redemption = require('./models/Redemption');
const User = require('./models/User');
require('dotenv').config({ path: './backend/.env' });

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to DB");
    const all = await Redemption.find({}).populate('userId');
    console.log(JSON.stringify(all, null, 2));
    mongoose.disconnect();
});
