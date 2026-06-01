import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
    getPrices, getPromotions, getUserTransactions,
    getUserRedemptions, createFeedback, getNotifications,
    getSettings, getUserReferrals
} from '../api/transactions';
import TierCard from '../components/TierCard';
import RateFuelSyncWidget from '../components/RateFuelSyncWidget';
import {
    Wallet, Gift, Receipt, Tag, Star, X, CheckCircle,
    AlertTriangle, Loader2, Copy, Check, TrendingUp,
    Droplet, IndianRupee, Bell, ArrowRight, Fuel,
    MessageSquare, Zap, Clock, ChevronRight, Share2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

// ── Fuel colour map ───────────────────────────────────────────
const FUEL_COLORS = {
    Petrol:           '#15803d',
    'Premium Petrol': '#ef4444',
    Premium:          '#ef4444',
    Diesel:           '#1e40af',
    CNG:              '#eab308',
    LPG:              '#4ade80',
    rpg:              '#4ade80',
    RPG:              '#4ade80',
    'EV Charging':    '#22c55e',
    EV:               '#22c55e',
    ev:               '#22c55e',
    'Referral Bonus':  '#a855f7',
};

// ── Tier helper ───────────────────────────────────────────────
const TIERS = [
    { name: 'Bronze',   min: 0,    nextAt: 500  },
    { name: 'Silver',   min: 500,  nextAt: 1000 },
    { name: 'Gold',     min: 1000, nextAt: 2000 },
    { name: 'Platinum', min: 2000, nextAt: null },
];
const getTier = (pts) => TIERS.find(t => pts >= t.min && (t.nextAt === null || pts < t.nextAt)) || TIERS[0];

const inputCls = 'w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500';

// ── Feedback modal ────────────────────────────────────────────
const FeedbackModal = ({ onClose, onSubmit, themeColor }) => {
    const [rating,   setRating]   = useState(5);
    const [category, setCategory] = useState('Fuel Quality');
    const [comment,  setComment]  = useState('');
    const [loading,  setLoading]  = useState(false);
    const [error,    setError]    = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) { setError('Please write a comment'); return; }
        setLoading(true);
        try {
            await onSubmit({ rating, category, comment });
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit');
        } finally { setLoading(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
                onClick={e => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" style={{ color: themeColor }} />
                        <h3 className="text-white font-bold">Share Feedback</h3>
                    </div>
                    <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    <AnimatePresence>
                        {error && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                                <AlertTriangle className="w-4 h-4 text-red-400" />
                                <p className="text-red-400 text-sm">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Stars */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Rating</label>
                        <div className="flex gap-2">
                            {[1,2,3,4,5].map(s => (
                                <button key={s} type="button" onClick={() => setRating(s)} className="focus:outline-none transition-transform hover:scale-110">
                                    <Star className="w-9 h-9 transition-colors"
                                        fill={s <= rating ? '#fbbf24' : 'none'}
                                        stroke={s <= rating ? '#fbbf24' : '#475569'} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
                        <div className="flex flex-wrap gap-2">
                            {['Fuel Quality','Staff Behaviour','Waiting Time','Cleanliness','Pricing','Other'].map(c => (
                                <button key={c} type="button" onClick={() => setCategory(c)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${category === c ? 'text-white border-transparent' : 'text-slate-400 border-slate-700 bg-slate-800 hover:text-white'}`}
                                    style={category === c ? { backgroundColor: themeColor } : {}}>
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Comment */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Your Comment</label>
                        <textarea rows={3} required value={comment} onChange={e => setComment(e.target.value)}
                            className={inputCls}
                            placeholder="Tell us what you liked or what needs improvement…" />
                    </div>

                    <div className="flex gap-3 pt-1">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: themeColor }}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            Submit
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

// ── Quick stat card ───────────────────────────────────────────
const QuickStat = ({ label, value, sub, icon: Icon, color, to, delay }) => {
    const Inner = () => (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all group">
            <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + '20' }}>
                    <Icon className="w-5 h-5" style={{ color }} />
                </div>
                {to && <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-400 transition-colors" />}
            </div>
            <p className="text-2xl font-extrabold text-white">{value}</p>
            <p className="text-slate-400 text-sm mt-0.5">{label}</p>
            {sub && <p className="text-slate-600 text-xs mt-1">{sub}</p>}
        </motion.div>
    );
    return to
        ? <Link to={to}><Inner /></Link>
        : <Inner />;
};

// ── Main dashboard ────────────────────────────────────────────
const CustomerDashboard = () => {
    const { user, pump, refreshUser } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [prices,      setPrices]      = useState([]);
    const [promotions,  setPromotions]  = useState([]);
    const [transactions, setTxns]       = useState([]);
    const [redemptions, setRedemptions] = useState([]);
    const [notifications, setNotifs]    = useState([]);
    const [feedbackModal, setFeedbackModal] = useState(false);
    const [copied,      setCopied]      = useState(false);
    const [success,     setSuccess]     = useState('');
    const [referrals,   setReferrals]   = useState([]);
    const [settings,    setSettings]    = useState(null);

    useEffect(() => {
        const fetchAllCustomerData = () => {
            refreshUser();
            getPrices().then(({ data }) => setPrices(data)).catch(() => {});
            getPromotions().then(({ data }) => setPromotions(Array.isArray(data) ? data : [])).catch(() => {});
            getUserTransactions(user._id).then(({ data }) => setTxns(Array.isArray(data) ? data : [])).catch(() => {});
            getUserRedemptions(user._id).then(({ data }) => setRedemptions(Array.isArray(data) ? data : [])).catch(() => {});
            getNotifications().then(({ data }) => setNotifs(Array.isArray(data) ? data : [])).catch(() => {});
            getSettings().then(({ data }) => setSettings(data)).catch(() => {});
            getUserReferrals().then(({ data }) => setReferrals(Array.isArray(data) ? data : [])).catch(() => {});
        };

        fetchAllCustomerData();
        const interval = setInterval(fetchAllCustomerData, 10000);
        return () => clearInterval(interval);
    }, [user._id]);

    const handleCopy = () => {
        if (user.referralCode) {
            navigator.clipboard.writeText(user.referralCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleFeedback = async (data) => {
        await createFeedback(data);
        setSuccess('Thank you for your feedback! 🙏');
        setTimeout(() => setSuccess(''), 4000);
    };

    const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

    // Derived stats
    const totalSpent    = useMemo(() => transactions.reduce((s, t) => s + (t.amount || 0), 0), [transactions]);
    const redeemedValue = useMemo(() => redemptions.filter(r => r.status === 'approved').reduce((s, r) => s + (r.points || 0), 0), [redemptions]);
    const pendingRedeem = useMemo(() => redemptions.filter(r => r.status === 'pending').length, [redemptions]);
    const tier          = getTier(user.points || 0);
    const pendingPoints = useMemo(() => referrals.filter(r => r.status === 'pending').reduce((s, r) => s + (r.points || 0), 0), [referrals]);
    const referralBonusPoints = settings?.loyalty?.referralBonusPoints ?? 500;
    const referralMinLiters = settings?.loyalty?.referralMinLiters ?? 0;
    const referralMinAmount = settings?.loyalty?.referralMinAmount ?? 0;

    // Spending chart data from last 7 transactions
    const spendChart = useMemo(() => {
        const arr = [...transactions].reverse().slice(-7);
        return arr.map(t => ({
            date: new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            amount: t.amount,
        }));
    }, [transactions]);

    // Active promos
    const activePromos = useMemo(() => promotions.filter(p => {
        const now = new Date();
        return !p.endDate || new Date(p.endDate) >= now;
    }).slice(0, 4), [promotions]);

    // Unread notifications
    const unreadNotifs = useMemo(() => notifications.filter(n => !n.read), [notifications]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Welcome back, <span style={{ color: themeColor }}>{user.name?.split(' ')[0]}</span> 👋
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Here's your loyalty summary at {pump?.name}</p>
                </div>
                {unreadNotifs.length > 0 && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                        <Bell className="w-3.5 h-3.5 text-orange-400" />
                        <span className="text-orange-400 text-xs font-semibold">{unreadNotifs.length} new</span>
                    </div>
                )}
            </div>

            {/* Flash */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Row 1: Tier card + Quick stats ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Tier card — full height */}
                <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }}>
                    <TierCard points={user.points || 0} to="/rewards" themeColor={themeColor} />
                </motion.div>

                {/* 3 quick-stat cards */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <QuickStat delay={0.1} label="Loyalty Points"   value={(user.points || 0).toLocaleString('en-IN')}
                        sub={pendingPoints > 0 ? `${tier.name} tier (+${pendingPoints} pending)` : `${tier.name} tier`} icon={Star} color="#f59e0b" to="/rewards" />
                    <QuickStat delay={0.15} label="Total Spent"     value={`₹${totalSpent.toLocaleString('en-IN')}`}
                        sub={`${transactions.length} transactions`} icon={IndianRupee} color={themeColor} to="/transactions" />
                    <QuickStat delay={0.2} label="Points Redeemed"  value={redeemedValue.toLocaleString('en-IN')}
                        sub={pendingRedeem > 0 ? `${pendingRedeem} pending` : 'up to date'} icon={Gift} color="#10b981" to="/rewards" />
                </div>
            </div>

            {/* ── Row 2: Spending chart + Refer + Fuel prices ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                {/* Spending chart */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-white font-semibold">Spending History</h3>
                            <p className="text-slate-500 text-xs mt-0.5">Your last {Math.min(7, spendChart.length)} transactions</p>
                        </div>
                        <Link to="/transactions"
                            className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-colors">
                            View All <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    {spendChart.length > 0 ? (
                        <ResponsiveContainer width="100%" height={180}>
                            <AreaChart data={spendChart} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                                <defs>
                                    <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%"  stopColor={themeColor} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={themeColor} stopOpacity={0}   />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '10px', color: '#e2e8f0', fontSize: 12 }}
                                    formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, 'Spent']} />
                                <Area type="monotone" dataKey="amount" stroke={themeColor} strokeWidth={2.5}
                                    fill="url(#spendGrad)" dot={{ fill: themeColor, r: 3 }} activeDot={{ r: 5 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-40 text-slate-600">
                            <div className="text-center">
                                <Receipt className="w-8 h-8 mx-auto mb-2" />
                                <p className="text-sm text-white">No transactions yet</p>
                                <p className="text-xs mt-1">Transactions will appear here once recorded</p>
                            </div>
                        </div>
                    )}

                    {/* Recent transactions mini-list */}
                    {transactions.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                            {transactions.slice(0, 3).map(t => (
                                <div key={t._id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                                            style={{ backgroundColor: (FUEL_COLORS[t.fuelType] || themeColor) + '20' }}>
                                            <Fuel className="w-3.5 h-3.5" style={{ color: FUEL_COLORS[t.fuelType] || themeColor }} />
                                        </div>
                                        <div>
                                            <p className="text-white text-xs font-medium">
                                                {t.fuelType === 'Referral Bonus' ? t.fuelType : `${t.fuelType} · ${t.liters}L`}
                                            </p>
                                            <p className="text-slate-500 text-[10px]">
                                                {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        {t.fuelType === 'Referral Bonus' ? (
                                            <p className="text-slate-500 text-xs font-medium">—</p>
                                        ) : (
                                            <p className="text-white text-xs font-bold">₹{t.amount.toLocaleString('en-IN')}</p>
                                        )}
                                        <p className="text-emerald-400 text-[10px]">+{t.pointsEarned} pts</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>

                {/* Right column: Refer + Fuel prices */}
                <div className="space-y-4">
                    {/* Refer & Earn */}
                    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                        className="relative rounded-2xl p-5 overflow-hidden"
                        style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #1e1b4b 100%)' }}>
                        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-30 bg-purple-400" />
                        <div className="flex items-center gap-2 mb-1">
                            <Share2 className="w-4 h-4 text-purple-300" />
                            <h4 className="text-white font-bold">Refer & Earn</h4>
                        </div>
                        <p className="text-purple-200 text-xs mb-4">
                            Get <span className="font-bold text-white">{referralBonusPoints} Bonus Points</span> for every friend who joins
                            {referralMinLiters > 0 && referralMinAmount > 0 ? (
                                ` after they purchase at least ${referralMinLiters}L of fuel and spend ₹${referralMinAmount.toLocaleString('en-IN')}.`
                            ) : referralMinLiters > 0 ? (
                                ` after they purchase at least ${referralMinLiters}L of fuel.`
                            ) : referralMinAmount > 0 ? (
                                ` after they spend at least ₹${referralMinAmount.toLocaleString('en-IN')}.`
                            ) : '.'}
                        </p>
                        <div className="bg-white/10 rounded-xl p-3 flex items-center gap-3 border border-white/15">
                            <div className="flex-1">
                                <p className="text-purple-300 text-[10px] mb-0.5">Your Referral Code</p>
                                <p className="text-white font-mono font-bold tracking-wider">
                                    {user.referralCode || '—'}
                                </p>
                            </div>
                            <button onClick={handleCopy}
                                className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors">
                                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white" />}
                            </button>
                        </div>
                        {copied && <p className="text-emerald-400 text-xs mt-1.5">✓ Copied to clipboard!</p>}
                    </motion.div>

                    {/* Fuel prices */}
                    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Droplet className="w-4 h-4" style={{ color: themeColor }} />
                                <h4 className="text-white font-semibold text-sm">Fuel Prices</h4>
                            </div>
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        </div>
                        <div className="space-y-2">
                            {prices.map(p => (
                                <div key={p.fuelType} className="flex items-center justify-between p-2.5 rounded-xl"
                                    style={{ backgroundColor: (FUEL_COLORS[p.fuelType] || themeColor) + '10' }}>
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: FUEL_COLORS[p.fuelType] || themeColor }} />
                                        <span className="text-slate-300 text-sm font-medium">{p.fuelType}</span>
                                    </div>
                                    <span className="text-white font-bold text-sm">₹{p.price}/L</span>
                                </div>
                            ))}
                            {prices.length === 0 && (
                                <p className="text-slate-600 text-xs text-center py-3">Price data unavailable</p>
                            )}
                        </div>
                    </motion.div>

                    {/* Your Referrals Card */}
                    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.38 }}
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <Gift className="w-4 h-4 text-purple-400" />
                            <h4 className="text-white font-semibold text-sm">Your Referrals</h4>
                        </div>
                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                            {referrals.map(ref => {
                                const isPending = ref.status === 'pending';
                                const pctLiters = ref.requiredLiters > 0 ? Math.min(100, Math.round((ref.accumulatedLiters / ref.requiredLiters) * 100)) : 100;
                                const pctAmount = ref.requiredAmount > 0 ? Math.min(100, Math.round((ref.accumulatedAmount / ref.requiredAmount) * 100)) : 100;
                                return (
                                    <div key={ref._id} className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="min-w-0">
                                                <p className="text-white text-xs font-semibold truncate">{ref.referredId?.name || 'New User'}</p>
                                                <p className="text-slate-500 text-[10px]">
                                                    Joined {new Date(ref.referredId?.createdAt || ref.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                </p>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                {isPending ? (
                                                    <span className="inline-flex items-center text-[9px] font-semibold text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded-md">
                                                        ⏳ Pending
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center text-[9px] font-semibold text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded-md">
                                                        ✓ Completed
                                                    </span>
                                                )}
                                                <p className="text-slate-300 text-[9px] mt-0.5 font-medium">+{ref.points} pts</p>
                                            </div>
                                        </div>

                                        {isPending && (
                                            <div className="space-y-2 pt-1 border-t border-slate-800/40">
                                                {ref.requiredLiters > 0 && (
                                                    <div className="space-y-1">
                                                        <div className="flex justify-between text-[9px] text-slate-400">
                                                            <span>Fuel: {ref.accumulatedLiters.toFixed(1)}L / {ref.requiredLiters}L</span>
                                                            <span>{pctLiters}%</span>
                                                        </div>
                                                        <div className="w-full bg-slate-700 rounded-full h-1 overflow-hidden">
                                                            <div className="bg-orange-500 h-1 rounded-full transition-all duration-500"
                                                                style={{ width: `${pctLiters}%` }} />
                                                        </div>
                                                    </div>
                                                )}
                                                {ref.requiredAmount > 0 && (
                                                    <div className="space-y-1">
                                                        <div className="flex justify-between text-[9px] text-slate-400">
                                                            <span>Spent: ₹{ref.accumulatedAmount.toLocaleString('en-IN')} / ₹{ref.requiredAmount.toLocaleString('en-IN')}</span>
                                                            <span>{pctAmount}%</span>
                                                        </div>
                                                        <div className="w-full bg-slate-700 rounded-full h-1 overflow-hidden">
                                                            <div className="bg-orange-500 h-1 rounded-full transition-all duration-500"
                                                                style={{ width: `${pctAmount}%` }} />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {referrals.length === 0 && (
                                <div className="text-center py-4">
                                    <p className="text-slate-500 text-xs">No friends referred yet</p>
                                    <p className="text-slate-600 text-[10px] mt-0.5">Share your code above to start earning!</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ── Row 3: Active Promotions ── */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5" style={{ color: themeColor }} />
                        <h3 className="text-white font-bold">Active Offers For You</h3>
                        {activePromos.length > 0 && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: themeColor }}>
                                {activePromos.length}
                            </span>
                        )}
                    </div>
                    <Link to="/promotions" className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors">
                        View all <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>

                {activePromos.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activePromos.map((promo, idx) => {
                            const colors = [themeColor, '#8b5cf6', '#10b981', '#3b82f6'];
                            const col = colors[idx % colors.length];
                            return (
                                <motion.div key={promo._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 + idx * 0.05 }}
                                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-600 transition-all">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                                            style={{ backgroundColor: col + '20' }}>
                                            <Tag className="w-5 h-5" style={{ color: col }} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2 mb-1">
                                                <h4 className="text-white font-semibold text-sm">{promo.title}</h4>
                                                <button onClick={() => {
                                                    navigator.clipboard.writeText(promo.code);
                                                    flash(`Code "${promo.code}" copied!`);
                                                }}
                                                    className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg border flex-shrink-0 hover:opacity-80 transition-opacity"
                                                    style={{ color: col, borderColor: col + '40', backgroundColor: col + '10' }}>
                                                    {promo.code} <Copy className="w-2.5 h-2.5 inline ml-1" />
                                                </button>
                                            </div>
                                            <p className="text-slate-400 text-xs mb-2">{promo.description}</p>
                                            <div className="flex items-center gap-3 text-xs">
                                                <span className="font-bold" style={{ color: col }}>
                                                    {promo.discountType === 'percentage' ? `${promo.discountValue}% OFF` : `₹${promo.discountValue} OFF`}
                                                </span>
                                                {promo.endDate && (
                                                    <span className="text-slate-500 flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        Expires {new Date(promo.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="p-8 text-center bg-slate-900 border border-slate-800 border-dashed rounded-2xl text-slate-600">
                        <Tag className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-white text-sm font-medium">No active promotions right now</p>
                        <p className="text-xs mt-1">Check back soon for special offers!</p>
                    </div>
                )}
            </motion.div>

            {/* ── Row 4: Feedback CTA + Notifications ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Feedback CTA */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
                    className="relative rounded-2xl p-6 text-white overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${themeColor}90 0%, ${themeColor}40 100%)`, border: `1px solid ${themeColor}40` }}>
                    <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-30" style={{ backgroundColor: themeColor }} />
                    <h3 className="text-xl font-bold mb-1">How was your experience?</h3>
                    <p className="text-white/70 text-sm mb-4">Rate your visit at <span className="font-bold text-white">{pump?.name || 'the pump'}</span> — fuel quality, staff, waiting time & more.</p>
                    <button onClick={() => setFeedbackModal(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all text-sm"
                        style={{ color: themeColor }}>
                        <MessageSquare className="w-4 h-4" /> Give Feedback
                    </button>
                </motion.div>

                {/* Recent notifications */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4" style={{ color: themeColor }} />
                            <h4 className="text-white font-semibold text-sm">Recent Notifications</h4>
                        </div>
                        {unreadNotifs.length > 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: themeColor }}>
                                {unreadNotifs.length} new
                            </span>
                        )}
                    </div>
                    {notifications.length > 0 ? (
                        <div className="space-y-2">
                            {notifications.slice(0, 4).map(n => (
                                <div key={n._id} className={`flex items-start gap-2.5 p-2.5 rounded-xl transition-colors ${!n.read ? 'bg-slate-800' : ''}`}>
                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${!n.read ? 'bg-orange-400' : 'bg-slate-700'}`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-300 text-xs leading-relaxed">{n.message}</p>
                                        <p className="text-slate-600 text-[10px] mt-0.5">
                                            {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-24 text-slate-600">
                            <div className="text-center">
                                <Bell className="w-6 h-6 mx-auto mb-1" />
                                <p className="text-xs text-white">No notifications yet</p>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* ── Rate FuelSync Platform ── */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>
                <RateFuelSyncWidget themeColor={themeColor} />
            </motion.div>

            {/* Modals */}
            <AnimatePresence>
                {feedbackModal && (
                    <FeedbackModal themeColor={themeColor} onClose={() => setFeedbackModal(false)} onSubmit={handleFeedback} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default CustomerDashboard;
