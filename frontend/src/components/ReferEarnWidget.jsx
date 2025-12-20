import { Copy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ReferEarnWidget = () => {
    const { user } = useAuth();

    return (
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
            <h3 className="text-lg font-bold mb-1">Refer & Earn</h3>
            <p className="text-sm text-purple-100 mb-4 line-clamp-2">Get <span className="font-bold text-white">500 Bonus Points</span> for every friend who joins.</p>

            <div className="bg-white/10 p-1 rounded-lg flex items-center border border-white/20">
                <div className="flex-1 px-3">
                    <p className="text-xs text-purple-200">Your Code</p>
                    <p className="font-mono font-bold tracking-wider">{user.referralCode || 'Generate via Register'}</p>
                </div>
                <button
                    onClick={() => navigator.clipboard.writeText(user.referralCode)}
                    className="bg-white/20 hover:bg-white/30 p-2 rounded-md transition-colors"
                >
                    <Copy size={16} />
                </button>
            </div>
        </div>
    );
};

export default ReferEarnWidget;
