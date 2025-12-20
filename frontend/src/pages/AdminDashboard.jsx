import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import StatsCard from '../components/StatsCard';
import StationPerformanceChart from '../components/StationPerformanceChart';
import FuelPriceWidget from '../components/FuelPriceWidget';
import LoyalCustomers from '../components/LoyalCustomers';
import UserFeedback from '../components/UserFeedback';
import PromotionsWidget from '../components/PromotionsWidget';
import { Users, DollarSign, CreditCard, Star } from 'lucide-react';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalPoints: 0,
        redeemedValue: 0,
        transactionsToday: 0,
        newCustomers: 0,
        totalSales: 0 // Optional, used elsewhere maybe
    });
    const [chartData, setChartData] = useState([]);
    const [topCustomers, setTopCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${config.API_URL}/transactions/analytics`, configHeaders);

                setStats(data.stats);
                setChartData(data.chartData);
                setTopCustomers(data.topCustomers);

                setLoading(false);
            } catch (error) {
                console.error("Error fetching dashboard data", error);
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [user.token]);

    if (loading) return <div className="text-center mt-10">Loading Dashboard...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
                <p className="text-gray-500 text-sm">Welcome back, here's what's happening today.</p>
            </div>

            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Points"
                    value={stats.totalPoints.toLocaleString()}
                    icon={Star}
                    color="bg-blue-100 text-blue-600"
                    trend="up"
                    trendValue="Live"
                    to="/rewards"
                />
                <StatsCard
                    title="Redeemed Value"
                    value={`₹${stats.redeemedValue.toLocaleString()}`}
                    icon={DollarSign}
                    color="bg-purple-100 text-purple-600"
                    trend="up"
                    trendValue="Live"
                    to="/rewards"
                />
                <StatsCard
                    title="Transactions Today"
                    value={stats.transactionsToday}
                    icon={CreditCard}
                    color="bg-orange-100 text-orange-600"
                    trend="neutral"
                    trendValue="Daily"
                    to="/transactions"
                />
                <StatsCard
                    title="New Customers"
                    value={stats.newCustomers}
                    icon={Users}
                    color="bg-pink-100 text-pink-600"
                    trend="up"
                    trendValue="Today"
                    to="/admin/customers"
                />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column (Chart) */}
                <div className="lg:col-span-2 h-96">
                    <StationPerformanceChart data={chartData} />
                </div>

                {/* Right Column (Fuel Prices) */}
                <div>
                    <FuelPriceWidget isAdmin={true} />
                </div>
            </div>

            {/* Bottom Widgets Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <LoyalCustomers customers={topCustomers} />
                <UserFeedback />
                <PromotionsWidget />
            </div>
        </div>
    );
};

export default AdminDashboard;
