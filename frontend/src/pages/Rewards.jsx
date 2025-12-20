import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { Check, X, Clock, Gift, Award } from 'lucide-react';
import clsx from 'clsx';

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
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Rewards & Redemption</h2>
                    <p className="text-gray-500 text-sm">Convert your loyalty points into value</p>
                </div>
            </div>

            {user.role === 'customer' && (
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="card bg-gradient-to-r from-indigo-600 to-purple-600 text-white md:w-1/3">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-white/20 rounded-lg"><Award size={24} /></div>
                            <h3 className="text-lg font-bold">Your Balance</h3>
                        </div>
                        <p className="text-4xl font-bold mb-1">{user.points}</p>
                        <p className="text-indigo-200 text-sm">Available Points</p>
                    </div>

                    <div className="card flex-1">
                        <h3 className="text-lg font-bold mb-4 text-gray-900">Redeem Points</h3>
                        <form onSubmit={handleRedeem} className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Enter Points</label>
                                <input
                                    type="number" min="1" max={user.points} required
                                    className="input-field"
                                    placeholder="e.g. 500"
                                    value={pointsToRedeem}
                                    onChange={(e) => setPointsToRedeem(e.target.value)}
                                />
                            </div>
                            <div className="flex items-end">
                                <button type="submit" className="btn-primary py-2.5 h-[42px]">Request Redeem</button>
                            </div>
                        </form>
                        <p className="text-xs text-gray-500 mt-2">Min redemption: 100 pts. Value: ₹1 per point.</p>
                    </div>
                </div>
            )}

            <div className="card p-0 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Redemption History</h3>
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {user.role === 'admin' && <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>}
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Points</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                            {user.role === 'admin' && <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {redemptions.map((item) => (
                            <tr key={item._id} className="hover:bg-gray-50">
                                {user.role === 'admin' && (
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {item.userId?.name} <br /> <span className="text-xs text-gray-500">{item.userId?.email}</span>
                                    </td>
                                )}
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                    {item.points}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={clsx(
                                        "px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full border",
                                        item.status === 'approved' && "bg-green-50 text-green-700 border-green-200",
                                        item.status === 'rejected' && "bg-red-50 text-red-700 border-red-200",
                                        item.status === 'pending' && "bg-yellow-50 text-yellow-700 border-yellow-200"
                                    )}>
                                        {item.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(item.requestDate).toLocaleDateString()}
                                </td>
                                {user.role === 'admin' && (
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {item.status === 'pending' && (
                                            <div className="flex space-x-2">
                                                <button onClick={() => handleStatusUpdate(item._id, 'approved')} className="p-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100"><Check className="w-4 h-4" /></button>
                                                <button onClick={() => handleStatusUpdate(item._id, 'rejected')} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100"><X className="w-4 h-4" /></button>
                                            </div>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Rewards;
