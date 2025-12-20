const axios = require('axios');

const API_URL = 'https://fuelsync-q1m3.onrender.com/api';

async function testFeatures() {
    try {
        // 1. Setup: Register Admin and Customer
        const adminUser = {
            name: 'Admin User',
            email: `admin${Date.now()}@example.com`,
            password: 'password123',
            role: 'admin'
        };
        const customerUser = {
            name: 'Customer User',
            email: `cust${Date.now()}@example.com`,
            password: 'password123',
            role: 'customer'
        };

        console.log('Registering users...');
        const adminRes = await axios.post(`${API_URL}/auth/register`, adminUser);
        const adminToken = adminRes.data.token;

        const custRes = await axios.post(`${API_URL}/auth/register`, customerUser);
        const custToken = custRes.data.token;
        const custId = custRes.data._id;

        console.log(`Users registered. Admin: ${adminRes.data._id}, Customer: ${custId}`);

        // 2. Create Transaction (as Admin)
        console.log('Creating Transaction...');
        const transactionData = {
            userId: custId,
            fuelType: 'Petrol',
            liters: 10,
            amount: 1000
        };
        const configAdmin = { headers: { Authorization: `Bearer ${adminToken}` } };

        const transRes = await axios.post(`${API_URL}/transactions`, transactionData, configAdmin);
        console.log('Transaction Success:', transRes.status);

        // 3. Verify Points Update (as Customer)
        console.log('Verifying Points...');
        const configCust = { headers: { Authorization: `Bearer ${custToken}` } };
        // We need an endpoint to get user profile or similar. 
        // Using transaction history endpoint for now or check if login returns updated points.
        // Let's re-login to check points
        const loginRes = await axios.post(`${API_URL}/auth/login`, { email: customerUser.email, password: customerUser.password });
        console.log(`Current Points: ${loginRes.data.points}`);

        if (loginRes.data.points > 0) {
            console.log('Points logic verified.');
        } else {
            console.error('Points failed to update.');
        }

        // 4. Redeem Reward
        console.log('Requesting Redemption...');
        const redeemRes = await axios.post(`${API_URL}/rewards/redeem`, {
            userId: custId,
            points: 10
        }, configCust);
        console.log('Redemption Request Success:', redeemRes.status);

    } catch (error) {
        console.error('Feature Test Failed:', error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
    }
}

testFeatures();
