import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { Check, X, Clock, Gift, Award, TrendingUp, Wallet, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const Rewards = () => {
    const { user, refreshUser } = useAuth();
    const [redemptions, setRedemptions] = useState([]);
    const [pointsToRedeem, setPointsToRedeem] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        refreshUser();
        fetchRedemptions();
    }, [user.token]);

    const fetchRedemptions = async () => {
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
            const url = user.role === 'admin'
                ? `${config.API_URL}/rewards`
                : `${config.API_URL}/rewards/user/${user._id}`;
            const { data } = await axios.get(url, configHeaders);
            setRedemptions(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching redemptions", error);
            setLoading(false);
        }
    };

    const handleRedeem = async (e) => {
        e.preventDefault();
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post(`${config.API_URL}/rewards/redeem`, { userId: user._id, points: pointsToRedeem }, configHeaders);
            setPointsToRedeem('');
            fetchRedemptions();
            alert("Redemption request submitted!");
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Failed to redeem");
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`${config.API_URL}/rewards/${id}`, { status }, configHeaders);
            fetchRedemptions();
        } catch (error) {
            console.error(error);
            alert("Failed to update status");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center px-1">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rewards & Redemption</h2>
                    <p className="text-gray-500 mt-1">Convert your loyalty points into real value.</p>
                </div>
            </div>

            {user.role === 'customer' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Balance Card */}
                    <div className="md:col-span-1 relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white p-8 shadow-xl shadow-indigo-200">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                        <div className="relative z-10 flex flex-col h-full justify-between">
                            <div className="flex items-start justify-between">
                                <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl">
                                    <Wallet size={28} className="text-white" />
                                </div>
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">
                                    Verified
                                </span>
                            </div>

                            <div className="mt-8">
                                <p className="text-indigo-100 text-sm font-medium mb-1">Total Balance</p>
                                <h3 className="text-5xl font-bold tracking-tight">{user.points}</h3>
                                <p className="text-indigo-200 text-xs mt-2 flex items-center gap-1">
                                    <TrendingUp size={12} /> Earned from transactions
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Redemption Form */}
                    <div className="md:col-span-2 card border-0 shadow-lg ring-1 ring-black/5 p-8 flex flex-col justify-center">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <Gift className="text-pink-500" /> Redeem Points
                        </h3>
                        <form onSubmit={handleRedeem} className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 w-full">
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Points to Redeem</label>
                                <div className="relative">
                                    <input
                                        type="number" min="1" max={user.points} required
                                        className="input-field h-14 pl-4 text-lg"
                                        placeholder="Min 100 points"
                                        value={pointsToRedeem}
                                        onChange={(e) => setPointsToRedeem(e.target.value)}
                                    />
                                    <div className="absolute right-4 top-4 text-xs font-bold text-gray-400">
                                        Max: {user.points}
                                    </div>
                                </div>
                            </div>
                            <button type="submit" className="w-full md:w-auto btn-primary h-14 px-8 text-lg shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
                                Request Redeem <ArrowRight size={18} />
                            </button>
                        </form>
                        <p className="text-xs text-gray-400 mt-4 leading-relaxed">
                            <span className="font-semibold text-gray-600">Note:</span> Minimum redemption is 100 points.
                            1 Point = ₹1. Redemption requests are processed within 24 hours.
                        </p>
                    </div>
                </div>
            )}

            {/* History Table */}
            <div className="card border-0 shadow-xl ring-1 ring-black/5 overflow-hidden p-0">
                <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Clock size={18} className="text-gray-400" /> Redemption History
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50">
                            <tr>
                                {user.role === 'admin' && <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>}
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Points</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                {user.role === 'admin' && <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-50">
                            {redemptions.length > 0 ? (
                                redemptions.map((item) => (
                                    <tr key={item._id} className="hover:bg-gray-50/80 transition-colors">
                                        {user.role === 'admin' && (
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs mr-3">
                                                        {item.userId?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-semibold text-gray-900">{item.userId?.name}</div>
                                                        <div className="text-xs text-gray-500">{item.userId?.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                        )}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                            {item.points} Pts
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={clsx(
                                                "px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full border",
                                                item.status === 'approved' && "bg-green-50 text-green-600 border-green-200",
                                                item.status === 'rejected' && "bg-red-50 text-red-600 border-red-200",
                                                item.status === 'pending' && "bg-amber-50 text-amber-600 border-amber-200"
                                            )}>
                                                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                                            {new Date(item.requestDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        {user.role === 'admin' && (
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                {item.status === 'pending' && (
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => handleStatusUpdate(item._id, 'approved')}
                                                            className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors border border-green-200"
                                                            title="Approve"
                                                        >
                                                            <Check className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusUpdate(item._id, 'rejected')}
                                                            className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
                                                            title="Reject"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400 text-sm">
                                        No redemption history found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Rewards;
