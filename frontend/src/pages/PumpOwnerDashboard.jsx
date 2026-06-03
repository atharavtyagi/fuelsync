import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    TrendingUp, Users, Receipt, Fuel, Gift, Copy,
    ArrowUpRight, ArrowDownRight, Loader2, Crown, ExternalLink,
    Zap, AlertTriangle, CheckCircle, Tag, BarChart3,
    MessageSquare, Settings, Target, Clock, Star, Edit3
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { getAnalytics, getPrices, getSettings, updateSettings } from '../api/transactions';
import { getJoinLink } from '../api/pump';
import RateFuelSyncWidget from '../components/RateFuelSyncWidget';

// All possible fuel type configs (colour, bg, border)
const FUEL_CONFIG = {
    Petrol:          { color: '#15803d', bg: 'bg-green-700/10',   border: 'border-green-700/20'   },
    'Premium Petrol':{ color: '#ef4444', bg: 'bg-red-500/10',     border: 'border-red-500/20'     },
    Premium:         { color: '#ef4444', bg: 'bg-red-500/10',     border: 'border-red-500/20'     },
    Diesel:          { color: '#1e40af', bg: 'bg-blue-800/10',    border: 'border-blue-800/20'    },
    CNG:             { color: '#eab308', bg: 'bg-yellow-500/10',  border: 'border-yellow-500/20'  },
    LPG:             { color: '#4ade80', bg: 'bg-green-400/10',   border: 'border-green-400/20'   },
    rpg:             { color: '#4ade80', bg: 'bg-green-400/10',   border: 'border-green-400/20'   },
    RPG:             { color: '#4ade80', bg: 'bg-green-400/10',   border: 'border-green-400/20'   },
    'EV Charging':   { color: '#22c55e', bg: 'bg-green-500/10',   border: 'border-green-500/20'   },
    EV:              { color: '#22c55e', bg: 'bg-green-500/10',   border: 'border-green-500/20'   },
    ev:              { color: '#22c55e', bg: 'bg-green-500/10',   border: 'border-green-500/20'   },
};
const FUEL_COLORS = Object.fromEntries(Object.entries(FUEL_CONFIG).map(([k, v]) => [k, v.color]));

const StatCard = ({ icon: Icon, label, value, sub, trend, color = '#f97316' }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all duration-200 group">
        <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ backgroundColor: color + '20' }}>
                <Icon className="w-5 h-5" style={{ color }} />
            </div>
            {trend !== undefined && (
                <span className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full ${trend >= 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
                    {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(trend)}%
                </span>
            )}
        </div>
        <p className="text-2xl font-bold text-white mb-0.5">{value}</p>
        <p className="text-slate-400 text-sm">{label}</p>
        {sub && <p className="text-slate-500 text-xs mt-0.5">{sub}</p>}
    </motion.div>
);

const MiniBar = ({ value, max, color }) => (
    <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1">
        <div className="h-1.5 rounded-full transition-all duration-700" style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%`, backgroundColor: color }} />
    </div>
);

const PumpOwnerDashboard = () => {
    const { user, pump, isOwner } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading]     = useState(true);
    const [joinLink, setJoinLink]   = useState('');
    const [copied, setCopied]       = useState(false);
    const [fuelPrices, setFuelPrices] = useState([]);
    const [dailyGoal, setDailyGoal] = useState(10000);
    const [isEditingGoal, setIsEditingGoal] = useState(false);
    const [goalInput, setGoalInput] = useState('10000');

    const themeColor = pump?.themeColor || '#15803d';

    const fetchSettings = async () => {
        try {
            const { data } = await getSettings();
            const val = data.general?.dailyRevenueGoal ?? 10000;
            setDailyGoal(val);
            setGoalInput(val.toString());
        } catch (err) { console.error('Settings error:', err); }
    };

    const handleSaveGoal = async () => {
        const newVal = parseInt(goalInput) || 0;
        if (newVal <= 0) return;
        try {
            const { data: curSettings } = await getSettings();
            const payload = {
                general: {
                    ...curSettings.general,
                    dailyRevenueGoal: newVal
                }
            };
            await updateSettings(payload);
            setDailyGoal(newVal);
            setIsEditingGoal(false);
        } catch (err) {
            console.error('Error updating goal settings:', err);
        }
    };

    const fetchData = async () => {
        try {
            const { data } = await getAnalytics();
            setAnalytics(data);
        } catch (err) { console.error('Analytics error:', err); }
        finally { setLoading(false); }
    };

    const fetchPrices = async () => {
        try {
            const { data } = await getPrices();
            setFuelPrices(Array.isArray(data) ? data : (data.prices || []));
        } catch { /* ignore */ }
    };

    useEffect(() => {
        fetchData();
        fetchSettings();
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchLink = async () => {
            try {
                const { data } = await getJoinLink();
                setJoinLink(data.joinLink);
            } catch { /* staff won't have this */ }
        };
        fetchLink();
    }, []);

    useEffect(() => {
        fetchPrices();
        const interval = setInterval(fetchPrices, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleCopy = async () => {
        if (joinLink) {
            await navigator.clipboard.writeText(joinLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const greeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
            </div>
        );
    }

    const stats         = analytics?.stats || {};
    const chartData     = analytics?.chartData || [];
    const fuelBreakdown = analytics?.fuelBreakdown || [];
    const topCustomers  = analytics?.topCustomers || [];
    const maxRevenue    = Math.max(...chartData.map(d => d.sales || 0), 1);

    const todaySales = stats.todaySales || 0;
    const goalPct = Math.min(100, Math.round((todaySales / dailyGoal) * 100));

    return (
        <div className="space-y-6">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        {greeting()}, {user?.name?.split(' ')[0]} 👋
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {pump?.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5">
                        <Crown className="w-4 h-4" style={{ color: themeColor }} />
                        <span className="text-white text-sm font-medium">{pump?.subscriptionPlan} Plan</span>
                        {pump?.subscriptionStatus === 'trial' && (
                            <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Trial</span>
                        )}
                    </div>
                    <Link to="/analytics"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl font-medium text-white transition-all hover:opacity-90"
                        style={{ backgroundColor: themeColor }}>
                        <BarChart3 className="w-4 h-4" /> Analytics
                    </Link>
                </div>
            </div>

            {/* ── Trial / Suspended Alert ── */}
            {pump?.subscriptionStatus === 'trial' && (
                <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-2xl flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                    <p className="text-yellow-400 text-sm font-medium">
                        You're on a free trial. <Link to="/subscription" className="underline hover:text-yellow-300">Upgrade your plan</Link> to unlock all features.
                    </p>
                </div>
            )}
            {pump?.subscriptionStatus === 'suspended' && (
                <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-2xl flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <p className="text-red-400 text-sm font-medium">Your account is suspended. Please contact support or upgrade your plan.</p>
                </div>
            )}

            {/* ── Stats Grid ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={TrendingUp} label="Total Revenue"        value={`₹${(stats.totalSales || 0).toLocaleString('en-IN')}`} sub="All time" color={themeColor} trend={stats.revenueTrend} />
                <StatCard icon={Users}      label="Total Customers"       value={stats.totalCustomers || 0} sub={`+${stats.newCustomers || 0} this week`} color="#6366f1" trend={stats.customerTrend} />
                <StatCard icon={Receipt}    label="Today's Transactions"  value={stats.transactionsToday || 0} color="#10b981" trend={stats.transactionTrend} />
                <StatCard icon={Gift}       label="Loyalty Points Issued" value={(stats.totalPoints || 0).toLocaleString()} sub={`${(stats.redeemedValue || 0).toLocaleString()} redeemed`} color="#f59e0b" />
            </div>

            {/* ── Charts Row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Weekly Sales Chart */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-white font-semibold">Weekly Sales</h3>
                            <p className="text-slate-400 text-xs mt-0.5">Last 7 days revenue</p>
                        </div>
                        <span className="text-xs text-slate-500 bg-slate-800 px-3 py-1 rounded-lg">₹{(stats.totalSales || 0).toLocaleString('en-IN')} total</span>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%"  stopColor={themeColor} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={themeColor} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                            <YAxis stroke="#64748b" tick={{ fontSize: 12 }} tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                                labelStyle={{ color: '#f8fafc' }}
                                formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Sales']}
                            />
                            <Area type="monotone" dataKey="sales" stroke={themeColor} strokeWidth={2.5} fill="url(#salesGrad)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Fuel Breakdown */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-white font-semibold mb-1">Fuel Breakdown</h3>
                    <p className="text-slate-400 text-xs mb-4">Sales by fuel type</p>
                    {fuelBreakdown.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={150}>
                                <PieChart>
                                    <Pie data={fuelBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                                        dataKey="total" nameKey="_id" strokeWidth={0}>
                                        {fuelBreakdown.map(entry => (
                                            <Cell key={entry._id} fill={FUEL_COLORS[entry._id] || '#64748b'} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '10px' }}
                                        formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="space-y-2.5 mt-2">
                                {fuelBreakdown.map(f => (
                                    <div key={f._id}>
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FUEL_COLORS[f._id] }} />
                                                <span className="text-slate-300 text-sm">{f._id}</span>
                                            </div>
                                            <span className="text-white text-sm font-semibold">{f.liters?.toFixed(0)}L</span>
                                        </div>
                                        <MiniBar value={f.liters || 0} max={Math.max(...fuelBreakdown.map(x => x.liters || 0), 1)} color={FUEL_COLORS[f._id]} />
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-slate-600">
                            <Fuel className="w-10 h-10 mb-2" />
                            <p className="text-sm">No fuel data yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Live Fuel Prices ── */}
            {fuelPrices.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2 flex-wrap">
                            <Fuel className="w-4 h-4 text-orange-400 flex-shrink-0" />
                            <h3 className="text-white font-semibold text-sm sm:text-base">Live Fuel Prices</h3>
                            <span className="flex items-center gap-1 text-[10px] sm:text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full flex-shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Live
                            </span>
                        </div>
                        <Link to="/config" className="text-xs font-medium hover:opacity-80 transition-opacity self-start sm:self-auto" style={{ color: themeColor }}>
                            {isOwner ? 'Update prices →' : 'View prices →'}
                        </Link>
                    </div>
                    {/* Dynamic grid: columns depend on how many fuel types the pump has */}
                    <div className={`grid gap-3 ${
                        (pump?.fuelTypes?.length || 3) <= 2 ? 'grid-cols-2' :
                        (pump?.fuelTypes?.length || 3) === 3 ? 'grid-cols-2 sm:grid-cols-3' :
                        (pump?.fuelTypes?.length || 3) === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-5'
                    }`}>
                        {(pump?.fuelTypes?.length > 0 ? pump.fuelTypes : ['Petrol', 'Diesel', 'CNG']).map(fuelType => {
                            const cfg = FUEL_CONFIG[fuelType] || { color: '#f97316', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
                            const p = fuelPrices.find(f => f.fuelType === fuelType);
                            return (
                                <div key={fuelType} className={`${cfg.bg} border ${cfg.border} rounded-xl p-3 sm:p-4 text-center min-w-0`}
                                    title={`${fuelType}: ${p?.price != null ? `₹${Number(p.price).toFixed(2)}` : 'price not set'}`}>
                                    <div className="flex items-center justify-center gap-1.5 mb-2">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
                                        <p className="text-slate-300 text-xs font-medium truncate">{fuelType}</p>
                                    </div>
                                    <p className="text-white font-extrabold text-lg sm:text-xl lg:text-2xl truncate">
                                        {p?.price != null ? `₹${Number(p.price).toFixed(2)}` : '—'}
                                    </p>
                                    <p className="text-slate-500 text-[10px] mt-1 truncate">
                                        {p?.price != null ? 'per litre' : 'price not set'}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Middle Row: Daily Goal + Quick Insights ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Daily Revenue Goal */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-orange-400" />
                            <h3 className="text-white font-semibold">Today's Revenue Goal</h3>
                        </div>
                        {isOwner && (
                            <button type="button" onClick={() => { setGoalInput(dailyGoal.toString()); setIsEditingGoal(true); }} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors" title="Edit goal">
                                <Edit3 className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                    
                    {isEditingGoal ? (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="text-slate-400 text-sm">₹</span>
                                <input type="number"
                                    value={goalInput}
                                    onChange={e => setGoalInput(e.target.value)}
                                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none focus:border-orange-500"
                                    placeholder="Enter goal" />
                            </div>
                            <div className="flex justify-end gap-2 text-xs">
                                <button type="button" onClick={() => setIsEditingGoal(false)} className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white rounded-lg transition-colors">
                                    Cancel
                                </button>
                                <button type="button" onClick={handleSaveGoal} className="px-2.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-colors">
                                    Save
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-end justify-between mb-2">
                                <div>
                                    <p className="text-3xl font-bold text-white">₹{todaySales.toLocaleString('en-IN')}</p>
                                    <p className="text-slate-400 text-xs">of ₹{dailyGoal.toLocaleString('en-IN')} goal</p>
                                </div>
                                <span className={`text-lg font-bold ${goalPct >= 100 ? 'text-emerald-400' : goalPct >= 60 ? 'text-orange-400' : 'text-red-400'}`}>
                                    {goalPct}%
                                </span>
                            </div>
                            <div className="w-full bg-slate-800 rounded-full h-3">
                                <div className="h-3 rounded-full transition-all duration-1000"
                                    style={{ width: `${goalPct}%`, backgroundColor: goalPct >= 100 ? '#10b981' : goalPct >= 60 ? themeColor : '#ef4444' }} />
                            </div>
                            <p className="text-slate-500 text-xs mt-2">
                                {goalPct >= 100 ? '🎉 Goal achieved!' : `₹${(Math.max(0, dailyGoal - todaySales)).toLocaleString('en-IN')} remaining`}
                            </p>
                        </>
                    )}
                </div>

                {/* Quick Insights */}
                <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Zap className="w-4 h-4 text-yellow-400" />
                        <h3 className="text-white font-semibold">Quick Insights</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: 'Avg Transaction',   value: stats.transactionsToday > 0 ? `₹${Math.round((todaySales || 0) / stats.transactionsToday).toLocaleString('en-IN')}` : '—', icon: Receipt,  color: '#10b981' },
                            { label: 'Active Customers',  value: stats.totalCustomers || 0, icon: Users, color: '#6366f1' },
                            { label: 'Pending Feedback',  value: stats.pendingFeedback || 0, icon: MessageSquare, color: '#f59e0b' },
                            { label: 'Active Promotions', value: stats.activePromotions || 0, icon: Tag,  color: '#ec4899' },
                        ].map(item => (
                            <div key={item.label} className="bg-slate-800/60 rounded-xl p-3 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                    style={{ backgroundColor: item.color + '20' }}>
                                    <item.icon className="w-4 h-4" style={{ color: item.color }} />
                                </div>
                                <div>
                                    <p className="text-white font-bold text-lg leading-none">{item.value}</p>
                                    <p className="text-slate-400 text-xs mt-0.5">{item.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Bottom Row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Customers */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-400" />
                            <h3 className="text-white font-semibold">Loyal Customers</h3>
                        </div>
                        <Link to="/customers" className="text-xs font-medium hover:opacity-80 transition-opacity" style={{ color: themeColor }}>
                            View all →
                        </Link>
                    </div>
                    {topCustomers.length === 0 ? (
                        <div className="text-center text-slate-600 py-8">
                            <Users className="w-10 h-10 mx-auto mb-2" />
                            <p className="text-sm">No customers yet</p>
                            {joinLink && <p className="text-xs mt-1">Share your join link to get started</p>}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {topCustomers.slice(0, 6).map((c, i) => (
                                <div key={c._id} className="flex items-center gap-3 group">
                                    <span className={`text-xs font-bold w-4 text-center flex-shrink-0 ${i === 0 ? 'text-yellow-400' : 'text-slate-600'}`}>{i + 1}</span>
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                                        style={{ backgroundColor: themeColor }}>
                                        {c.name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white text-sm font-medium truncate">{c.name}</p>
                                        <p className="text-slate-500 text-xs truncate">{c.email}</p>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-lg flex-shrink-0">
                                        <Gift className="w-3 h-3" style={{ color: themeColor }} />
                                        <span className="text-white text-xs font-medium">{c.points?.toLocaleString()} pts</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Actions + Join Link */}
                <div className="space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <div className="flex items-center gap-2 mb-4">
                            <Zap className="w-4 h-4" style={{ color: themeColor }} />
                            <h3 className="text-white font-semibold">Quick Actions</h3>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {[
                                { label: 'Add Transaction',  path: '/transactions', icon: Receipt,   color: '#10b981' },
                                { label: 'Manage Customers', path: '/customers',    icon: Users,     color: '#6366f1' },
                                { label: isOwner ? 'Fuel Prices' : 'View Prices', path: '/config',       icon: Fuel,      color: themeColor },
                                { label: 'Promotions',       path: '/promotions',   icon: Tag,       color: '#ec4899' },
                                { label: 'Rewards',          path: '/rewards',      icon: Gift,      color: '#f59e0b' },
                                { label: 'Analytics',        path: '/analytics',    icon: BarChart3, color: '#8b5cf6' },
                            ].map(({ label, path, icon: Icon, color }) => (
                                <Link key={path} to={path}
                                    className="flex flex-col items-center gap-1.5 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all group text-center">
                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                                        style={{ backgroundColor: color + '20' }}>
                                        <Icon className="w-4 h-4" style={{ color }} />
                                    </div>
                                    <span className="text-slate-400 text-xs font-medium group-hover:text-white transition-colors leading-tight">{label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Customer Join Link */}
                    {joinLink && (
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                            <p className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wide flex items-center gap-2">
                                <ExternalLink className="w-3.5 h-3.5" />Share with Customers
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="flex-1 bg-slate-800 rounded-lg px-3 py-2 min-w-0">
                                    <p className="text-xs text-slate-400 truncate">{joinLink}</p>
                                </div>
                                <button onClick={handleCopy}
                                    className="flex-shrink-0 p-2 rounded-lg transition-all"
                                    style={{ backgroundColor: copied ? '#10b981' : themeColor }}>
                                    {copied ? <span className="text-white text-xs font-bold px-1">Done</span> : <Copy className="w-4 h-4 text-white" />}
                                </button>
                            </div>
                            <p className="text-xs text-slate-600">Customers scan/click this link to register for loyalty</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Rate FuelSync Platform */}
            <RateFuelSyncWidget themeColor={themeColor} />

        </div>
    );
};

export default PumpOwnerDashboard;
