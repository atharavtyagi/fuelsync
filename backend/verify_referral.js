const axios = require('axios');

const API_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/register';

const testUser = {
    name: 'Test Verify',
    email: `test_verify_${Date.now()}@example.com`,
    password: 'password123',
    role: 'customer'
};

async function verifyReferral() {
    try {
        console.log('Attempting to register user with:', testUser);
        const response = await axios.post(API_URL, testUser);

        console.log('Registration Response:', response.status);
        if (response.data) {
            console.log('User created:', response.data.email);
            if (response.data.referralCode) {
                console.log('SUCCESS: Referral Code generated:', response.data.referralCode);
            } else {
                console.log('FAILURE: No referral code in response.');
                // Check if we need to fetch profile to see it, though controller returns it
                console.log('Full response data:', response.data);
            }
        }
    } catch (error) {
        console.error('Error registering user:', error.response ? error.response.data : error.message);
    }
}

verifyReferral();
