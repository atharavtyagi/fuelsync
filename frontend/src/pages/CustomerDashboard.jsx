import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import StatsCard from '../components/StatsCard';
import TierCard from '../components/TierCard';
import FuelEfficiencyChart from '../components/FuelEfficiencyChart';
import ReferEarnWidget from '../components/ReferEarnWidget';
import FuelPriceWidget from '../components/FuelPriceWidget';
import { Wallet, Gift, Receipt, Tag, ArrowRight, X, Star } from 'lucide-react';

const CustomerDashboard = () => {
    const { user, refreshUser } = useAuth();
    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        refreshUser();
    }, []);
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [isFillUpModalOpen, setIsFillUpModalOpen] = useState(false);
    const [feedbackData, setFeedbackData] = useState({ rating: 5, category: 'Service', comment: '' });

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${config.API_URL}/feedback`, feedbackData, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert('Thank you for your feedback!');
            setIsFeedbackModalOpen(false);
            setFeedbackData({ rating: 5, category: 'Service', comment: '' });
        } catch (error) {
            console.error("Error submitting feedback", error);
            alert('Failed to submit feedback. Please try again.');
        }
    };

    useEffect(() => {
        const fetchPromotions = async () => {
            try {
                const { data } = await axios.get(`${config.API_URL}/promotions`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setPromotions(data);
            } catch (error) {
                console.error("Error fetching promotions", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPromotions();
    }, [user.token]);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
                <p className="text-gray-500 text-sm">Welcome back, {user.name}</p>
            </div>

            {/* Top Row: Tier Card + Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Tier Card */}
                <div>
                    <TierCard points={user.points} to="/profile" />
                </div>

                {/* Stats Cards Cluster */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatsCard
                        title="Total Earned"
                        value={`${user.points || 0} pts`}
                        icon={Wallet}
                        color="bg-purple-100 text-purple-600"
                        trend="up"
                        trendValue="+12 pts" // To be made dynamic later
                        to="/rewards"
                    />
                    <StatsCard
                        title="Value Redeemed"
                        value="₹0" // To be made dynamic later
                        icon={Gift}
                        color="bg-green-100 text-green-600"
                        to="/rewards"
                    />
                    <StatsCard
                        title="Total Transactions"
                        value="0" // To be made dynamic later
                        icon={Receipt}
                        color="bg-orange-100 text-orange-600"
                        to="/transactions"
                    />
                </div>
            </div>

            {/* Middle Row: Efficiency Chart + Refer Earn */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-full">
                    <div className="lg:col-span-2 h-full">
                        <FuelEfficiencyChart onLogFillUp={() => setIsFillUpModalOpen(true)} />
                    </div>
                </div>

                <div className="space-y-6">
                    <ReferEarnWidget />
                    <FuelPriceWidget isAdmin={false} />
                </div>
            </div>

            {/* Bottom: Active Offers/Promotions */}
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-600 p-1 rounded-full"><div className="w-2 h-2 bg-white rounded-full"></div></div>
                <h3 className="text-lg font-bold text-gray-900">Active Offers For You</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {promotions.length > 0 ? (
                    promotions.slice(0, 4).map((promo, index) => (
                        <div key={promo._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
                            <div className={`p-3 rounded-xl h-fit ${index % 2 === 0 ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                                <Tag size={24} />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-gray-900">{promo.title}</h4>
                                    <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded">{promo.code}</span>
                                </div>
                                <p className="text-sm text-gray-500 mt-1 mb-3">{promo.description}</p>
                                <div className="flex items-center text-xs font-medium text-blue-600">
                                    {promo.discountType === 'percentage' ? `${promo.discountValue}% OFF` : `₹${promo.discountValue} OFF`}
                                    <span className="mx-2">•</span>
                                    Expires {new Date(promo.endDate).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full p-6 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-500">
                        No active promotions at the moment. Check back later!
                    </div>
                )}
            </div>

            {/* Feedback Section */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-bold">Enjoying FuelSync?</h3>
                    <p className="text-blue-100 text-sm mt-1">We'd love to hear your thoughts on how we can improve.</p>
                </div>
                <button
                    onClick={() => setIsFeedbackModalOpen(true)}
                    className="px-6 py-2.5 bg-white text-blue-600 font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-gray-50 transition"
                >
                    Give Feedback
                </button>
            </div>

            {/* Feedback Modal */}
            {isFeedbackModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-900">Share Your Feedback</h3>
                            <button onClick={() => setIsFeedbackModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleFeedbackSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">How was your experience?</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setFeedbackData({ ...feedbackData, rating: star })}
                                            className="focus:outline-none transition-transform hover:scale-110"
                                        >
                                            <Star
                                                size={32}
                                                fill={star <= feedbackData.rating ? "#FACC15" : "none"}
                                                stroke={star <= feedbackData.rating ? "#FACC15" : "#D1D5DB"}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select
                                    className="input-field"
                                    value={feedbackData.category}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, category: e.target.value })}
                                >
                                    <option value="Service">Service</option>
                                    <option value="App">App Experience</option>
                                    <option value="Fuel Quality">Fuel Quality</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
                                <textarea
                                    required
                                    rows="3"
                                    className="input-field"
                                    placeholder="Tell us what you liked or what needs improvement..."
                                    value={feedbackData.comment}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, comment: e.target.value })}
                                />
                            </div>

                            <div className="pt-2">
                                <button type="submit" className="w-full btn-primary py-3 shadow-lg shadow-blue-500/30">
                                    Submit Feedback
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Log Fill-up Modal */}
            {isFillUpModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-900">Log Fill-up</h3>
                            <button onClick={() => setIsFillUpModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            alert("Fill-up logged successfully! (Tracking is currently local-only)");
                            setIsFillUpModalOpen(false);
                            // Here you would typically save to backend or local storage
                        }} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fuel Amount (Liters)</label>
                                <input type="number" step="0.01" required className="input-field" placeholder="e.g. 25.5" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Total Cost (₹)</label>
                                <input type="number" required className="input-field" placeholder="e.g. 2500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Odometer Reading (km)</label>
                                <input type="number" required className="input-field" placeholder="e.g. 15042" />
                            </div>
                            <div className="pt-2">
                                <button type="submit" className="w-full btn-primary py-3 shadow-lg shadow-blue-500/30">
                                    Save Entry
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerDashboard;
