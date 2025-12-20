import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Analytics = () => {
    const { user } = useAuth();
    const [salesData, setSalesData] = useState([]); // Mocking sales over time for now as backend sends total
    const [fuelData, setFuelData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                // In a real scenario, the backend endpoint /api/transactions/analytics would provide this breakdown.
                // For this demo, we can fetch all transactions and process them client-side for better chart data.
                const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${config.API_URL}/transactions`, configHeaders);

                // Process Data for Sales over time (by Date)
                const salesMap = {};
                const fuelMap = { 'Petrol': 0, 'Diesel': 0, 'CNG': 0 };

                data.forEach(t => {
                    const date = new Date(t.date).toLocaleDateString();
                    if (!salesMap[date]) salesMap[date] = 0;
                    salesMap[date] += t.amount;

                    if (fuelMap[t.fuelType] !== undefined) {
                        fuelMap[t.fuelType] += t.liters;
                    }
                });

                const formattedSalesData = Object.keys(salesMap).map(date => ({
                    date,
                    sales: salesMap[date]
                })).slice(-7); // Last 7 days

                const formattedFuelData = Object.keys(fuelMap).map(type => ({
                    name: type,
                    value: fuelMap[type]
                }));

                setSalesData(formattedSalesData);
                setFuelData(formattedFuelData);
                setLoading(false);

            } catch (error) {
                console.error("Error fetching analytics", error);
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [user.token]);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

    if (loading) return <div>Loading Analytics...</div>;

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-800">Analytics</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Sales Overview (Last 7 Days)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={salesData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="sales" fill="#3B82F6" name="Sales (₹)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Fuel Distribution (Liters)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={fuelData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {fuelData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
