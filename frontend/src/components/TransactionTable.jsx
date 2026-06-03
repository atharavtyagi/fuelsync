import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Edit3, Star, Zap, Droplet, Calendar, IndianRupee, ChevronDown } from 'lucide-react';

const FUEL_COLORS = {
    Petrol:            { bg: 'bg-green-700/10',   text: 'text-green-400',   border: 'border-green-700/20',   dot: '#15803d' },
    'Premium Petrol':  { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20',     dot: '#ef4444' },
    Premium:           { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20',     dot: '#ef4444' },
    Diesel:            { bg: 'bg-blue-800/10',    text: 'text-blue-400',    border: 'border-blue-800/20',    dot: '#1e40af' },
    CNG:               { bg: 'bg-yellow-500/10',  text: 'text-yellow-400',  border: 'border-yellow-500/20',  dot: '#eab308' },
    LPG:               { bg: 'bg-green-400/10',   text: 'text-green-300',   border: 'border-green-400/20',   dot: '#4ade80' },
    rpg:               { bg: 'bg-green-400/10',   text: 'text-green-300',   border: 'border-green-400/20',   dot: '#4ade80' },
    RPG:               { bg: 'bg-green-400/10',   text: 'text-green-300',   border: 'border-green-400/20',   dot: '#4ade80' },
    'EV Charging':     { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    Electric:          { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    EV:                { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    ev:                { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    'Referral Bonus':  { bg: 'bg-purple-500/10',  text: 'text-purple-400',  border: 'border-purple-500/20',  dot: '#a855f7' },
};

const TransactionTable = ({ transactions, showUser = false, onEdit, onDelete, themeColor = '#f97316', user }) => {
    if (!transactions || transactions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-slate-600">
                <Droplet className="w-10 h-10 mb-3" />
                <p className="text-white font-medium">No transactions found</p>
                <p className="text-sm mt-1">Transactions will appear here once recorded</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-slate-800">
                        {showUser && (
                            <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                        )}
                        {showUser && (
                            <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Recorded By</th>
                        )}
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Fuel</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Liters</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Points</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Redeemed</th>
                        {showUser && (
                            <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                        )}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                    <AnimatePresence>
                        {transactions.map((t, idx) => {
                            const fuel = FUEL_COLORS[t.fuelType] || FUEL_COLORS.Petrol;
                            const initials = t.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

                            const isEditable = (() => {
                                if (!user) return false;
                                if (user.role === 'owner') return true;
                                if (user.role === 'staff') {
                                    const creatorId = t.createdBy?._id || t.createdBy;
                                    if (creatorId !== user._id) return false;
                                    
                                    const timeDiff = Date.now() - new Date(t.date).getTime();
                                    if (timeDiff > 15 * 60 * 1000) return false;

                                    if (!user.shiftLoginTime) return false;
                                    if (new Date(t.date) < new Date(user.shiftLoginTime)) return false;
                                    return true;
                                }
                                return false;
                            })();

                            return (
                                <motion.tr key={t._id}
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ delay: idx * 0.02 }}
                                    className="hover:bg-slate-800/40 transition-colors">

                                    {/* Customer */}
                                    {showUser && (
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                    style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                    {initials}
                                                </div>
                                                <div>
                                                    <p className="text-white text-sm font-medium">{t.userId?.name || 'Unknown'}</p>
                                                    <p className="text-slate-500 text-xs">{t.userId?.email || ''}</p>
                                                </div>
                                            </div>
                                        </td>
                                    )}

                                    {/* Recorded By */}
                                    {showUser && (
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {t.createdBy ? (
                                                <div>
                                                    <p className="text-white text-sm font-medium">{t.createdBy.name}</p>
                                                    <p className="text-slate-500 text-xs capitalize">{t.createdBy.role}</p>
                                                </div>
                                            ) : (
                                                <span className="text-slate-500 text-xs">—</span>
                                            )}
                                        </td>
                                    )}

                                    {/* Date */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <p className="text-slate-300 text-sm">
                                            {t.date ? new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                                        </p>
                                        <p className="text-slate-600 text-xs mt-0.5">
                                            {t.date ? new Date(t.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                                        </p>
                                    </td>

                                    {/* Fuel type */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-semibold border ${fuel.bg} ${fuel.text} ${fuel.border}`}>
                                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: fuel.dot }} />
                                            {t.fuelType}
                                        </span>
                                        {t.isDoublePoints && (
                                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md font-bold">
                                                2x
                                            </span>
                                        )}
                                    </td>

                                    {/* Liters */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        {t.fuelType === 'Referral Bonus' ? (
                                            <span className="text-slate-500 text-sm font-medium">—</span>
                                        ) : (
                                            <>
                                                <span className="text-slate-300 text-sm font-medium">{Number(t.liters).toFixed(1)}</span>
                                                <span className="text-slate-600 text-xs ml-1">L</span>
                                            </>
                                        )}
                                    </td>

                                    {/* Amount */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        {t.fuelType === 'Referral Bonus' ? (
                                            <span className="text-slate-500 text-sm font-medium">—</span>
                                        ) : (
                                            <>
                                                <span className="text-white font-bold text-sm">₹{Number(t.amount).toLocaleString('en-IN')}</span>
                                                {t.redeemedPoints > 0 && (
                                                    <p className="text-slate-500 text-xs mt-0.5 line-through">
                                                        ₹{(Number(t.amount) + Number(t.redeemedPoints)).toLocaleString('en-IN')}
                                                    </p>
                                                )}
                                            </>
                                        )}
                                    </td>

                                    {/* Points earned */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 text-yellow-400" />
                                            <span className="text-emerald-400 font-bold text-sm">+{t.pointsEarned}</span>
                                        </div>
                                    </td>

                                    {/* Redeemed */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        {t.redeemedPoints > 0 ? (
                                            <span className="text-orange-400 text-sm font-medium">-₹{t.redeemedPoints}</span>
                                        ) : (
                                            <span className="text-slate-700 text-sm">—</span>
                                        )}
                                    </td>

                                    {/* Actions */}
                                    {showUser && (
                                        <td className="px-5 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {isEditable && (
                                                    <button onClick={() => onEdit(t)}
                                                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                                                        <Edit3 className="w-3.5 h-3.5" /> Edit
                                                    </button>
                                                )}
                                                {user?.role === 'owner' && (
                                                    <button onClick={() => onDelete(t._id)}
                                                        className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </motion.tr>
                            );
                        })}
                    </AnimatePresence>
                </tbody>
            </table>
        </div>
    );
};

export default TransactionTable;
