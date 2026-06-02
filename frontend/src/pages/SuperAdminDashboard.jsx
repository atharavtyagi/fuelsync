import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Building2, Users, TrendingUp, Shield,
    CheckCircle, XCircle, Clock,
    Search, Activity, Loader2, Crown,
    BarChart3, RefreshCw, AlertTriangle,
    IndianRupee, UserCheck, Zap, ArrowUpRight,
    ArrowDownRight, Calendar, Eye, ChevronRight,
    Mail, Phone, MapPin, FileText, Fuel, X
} from 'lucide-react';
import { getPlatformStats, getAllPumps, suspendPump, activatePump, updateSubscription, getPumpById } from '../api/superAdmin';
import { getPlanPrice, getPlanDetails } from '../config/plans';

// ── helpers ──────────────────────────────────────────────────
const statusConfig = {
    active:    { color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: CheckCircle,    label: 'Active' },
    trial:     { color: 'bg-yellow-500/10  text-yellow-400  border-yellow-500/30',  icon: Clock,          label: 'Trial'  },
    pending:   { color: 'bg-indigo-500/10  text-indigo-400  border-indigo-500/30',  icon: Clock,          label: 'Pending' },
    suspended: { color: 'bg-red-500/10     text-red-400     border-red-500/30',     icon: XCircle,        label: 'Suspended' },
    cancelled: { color: 'bg-slate-700      text-slate-400   border-slate-600',      icon: XCircle,        label: 'Cancelled' },
};
const planColors = {
    Starter:    'bg-slate-700      text-slate-300',
    Standard:   'bg-blue-500/20    text-blue-400',
    Enterprise: 'bg-orange-500/20  text-orange-400',
};

// ── Stat card ────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, color, trend }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 hover:border-slate-700 transition-all duration-200 min-w-0"
        title={`${value?.toLocaleString?.() ?? value} - ${label}`}>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center ${color} flex-shrink-0`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            {trend !== undefined && (
                <div className={`flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'} flex-shrink-0`}>
                    {trend >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white truncate">{value?.toLocaleString?.() ?? value}</p>
        <p className="text-slate-400 text-xs sm:text-sm mt-1 truncate">{label}</p>
        {sub && <p className="text-slate-500 text-[10px] sm:text-xs mt-0.5 truncate">{sub}</p>}
    </motion.div>
);

// ── Mini bar chart ────────────────────────────────────────────
const MiniBar = ({ value, max, color }) => (
    <div className="w-full bg-slate-800 rounded-full h-1.5">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
);

// ════════════════════════════════════════════════════════════
//  MAIN DASHBOARD
// ════════════════════════════════════════════════════════════
const SuperAdminDashboard = () => {
    const [stats, setStats]                     = useState(null);
    const [pumps, setPumps]                     = useState([]);
    const [loading, setLoading]                 = useState(true);
    const [pumpsLoading, setPumpsLoading]       = useState(true);
    const [search, setSearch]                   = useState('');
    const [statusFilter, setStatusFilter]       = useState('');
    const [actionLoading, setActionLoading]     = useState(null);
    const [subscriptionModal, setSubscriptionModal] = useState(null);
    const [newPlan, setNewPlan]                 = useState('');
    const [detailsModal, setDetailsModal]       = useState(null);
    const [newStatus, setNewStatus]             = useState('');
    const [newRenewalDate, setNewRenewalDate]   = useState('');
    const [newTrialEndDate, setNewTrialEndDate] = useState('');
    const [activeTab, setActiveTab]             = useState('all'); // all | trial | suspended
    const [lastUpdated, setLastUpdated]         = useState(new Date());

    const fetchStats = async () => {
        try { 
            const { data } = await getPlatformStats(); 
            setStats(data); 
            setLastUpdated(new Date());
        }
        catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchPumps = async () => {
        setPumpsLoading(true);
        try {
            const { data } = await getAllPumps({ search, status: statusFilter });
            setPumps(data.pumps || []);
        } catch (err) { console.error(err); }
        finally { setPumpsLoading(false); }
    };

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 10000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetchPumps();
        const interval = setInterval(fetchPumps, 10000);
        return () => clearInterval(interval);
    }, [search, statusFilter]);

    const handleSuspend = async (pumpId) => {
        if (!window.confirm('Suspend this pump? All users will be blocked until reactivated.')) return;
        setActionLoading(pumpId + '-suspend');
        try { await suspendPump(pumpId); fetchPumps(); fetchStats(); }
        catch (err) { console.error(err); }
        finally { setActionLoading(null); }
    };

    const handleActivate = async (pumpId) => {
        setActionLoading(pumpId + '-activate');
        try { await activatePump(pumpId); fetchPumps(); fetchStats(); }
        catch (err) { console.error(err); }
        finally { setActionLoading(null); }
    };

    const handleUpdateSubscription = async () => {
        if (!subscriptionModal || !newPlan) return;
        setActionLoading(subscriptionModal._id + '-sub');
        try {
            await updateSubscription(subscriptionModal._id, {
                subscriptionPlan: newPlan,
                subscriptionStatus: newStatus,
                renewalDate: newStatus === 'active' ? (newRenewalDate || null) : null,
                trialEndDate: newStatus === 'trial' ? (newTrialEndDate || null) : null
            });
            setSubscriptionModal(null); fetchPumps(); fetchStats();
        } catch (err) { console.error(err); }
        finally { setActionLoading(null); }
    };

    const handleViewDetails = async (id) => {
        setActionLoading(id + '-view');
        try {
            const { data } = await getPumpById(id);
            setDetailsModal(data);
        } catch (e) {
            console.error('Failed to fetch pump details:', e);
        } finally {
            setActionLoading(null);
        }
    };

    // Filter pumps by active tab
    const filteredPumps = pumps.filter(p => {
        if (activeTab === 'trial') return p.subscriptionStatus === 'trial';
        if (activeTab === 'suspended') return p.subscriptionStatus === 'suspended';
        return true;
    });

    const trialPumps    = pumps.filter(p => p.subscriptionStatus === 'trial');
    const suspendedPumps = pumps.filter(p => p.subscriptionStatus === 'suspended');
    const maxRevenue    = Math.max(...pumps.map(p => p.stats?.revenue || 0), 1);

    return (
        <div className="space-y-6">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Shield className="w-4 h-4 text-white" />
                        </div>
                        Platform Overview
                    </h1>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">
                        FuelSync SaaS — Super Admin · Last updated {lastUpdated.toLocaleTimeString('en-IN')}
                    </p>
                </div>
                <button onClick={() => { fetchStats(); fetchPumps(); }}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-colors border border-slate-700 w-full sm:w-auto">
                    <RefreshCw className="w-4 h-4" /> Refresh
                </button>
            </div>

            {/* ── Stats Grid ── */}
            {loading ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 animate-pulse">
                            <div className="w-9 h-9 sm:w-11 sm:h-11 bg-slate-800 rounded-xl mb-4" />
                            <div className="h-6 sm:h-8 bg-slate-800 rounded mb-2 w-1/2" />
                            <div className="h-3 sm:h-4 bg-slate-800 rounded w-3/4" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={Building2}    label="Total Pumps"       value={stats?.overview?.totalPumps}    sub={`${stats?.overview?.activePumps} active`}        color="bg-orange-500"  trend={stats?.overview?.pumpsTrend} />
                    <StatCard icon={Users}         label="Total Users"       value={stats?.overview?.totalUsers}    sub={`${stats?.overview?.totalCustomers} customers`}  color="bg-blue-500"    trend={stats?.overview?.usersTrend}  />
                    <StatCard icon={IndianRupee}   label="Platform Revenue"  value={`₹${(stats?.overview?.totalRevenue || 0).toLocaleString('en-IN')}`}                   color="bg-emerald-500" trend={stats?.overview?.revenueTrend} />
                    <StatCard icon={Clock}         label="Trial Pumps"       value={stats?.overview?.trialPumps}    sub={`${stats?.overview?.suspendedPumps} suspended`}  color="bg-yellow-500"  trend={stats?.overview?.trialPumpsTrend} />
                </div>
            )}

            {/* ── Quick Insights Row ── */}
            {!loading && stats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {/* Plan breakdown */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Plan Distribution</p>
                        <div className="space-y-3">
                            {(stats.planDistribution || []).map(p => (
                                <div key={p._id}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${planColors[p._id] || 'bg-slate-700 text-slate-300'}`}>{p._id}</span>
                                        <span className="text-white text-sm font-bold">{p.count}</span>
                                    </div>
                                    <MiniBar value={p.count} max={stats?.overview?.totalPumps || 1}
                                        color={p._id === 'Enterprise' ? 'bg-orange-400' : p._id === 'Standard' ? 'bg-blue-400' : 'bg-slate-500'} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Revenue breakdown */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Revenue by Plan (est.)</p>
                        <div className="space-y-3">
                            {[
                                { plan: 'Starter', pricePerPump: getPlanPrice('Starter', 999), color: 'bg-slate-500' },
                                { plan: 'Standard', pricePerPump: getPlanPrice('Standard', 2499), color: 'bg-blue-400' },
                                { plan: 'Enterprise', pricePerPump: getPlanPrice('Enterprise', 4999), color: 'bg-orange-400' },
                            ].map(({ plan, pricePerPump, color }) => {
                                const count = (stats.planDistribution || []).find(p => p._id === plan)?.count || 0;
                                const rev = count * pricePerPump;
                                return (
                                    <div key={plan}>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-slate-400">{plan} ({count})</span>
                                            <span className="text-white font-semibold">₹{rev.toLocaleString('en-IN')}</span>
                                        </div>
                                        <MiniBar value={rev} max={5000 * (stats?.overview?.totalPumps || 1)} color={color} />
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Platform health */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Platform Health</p>
                        <div className="space-y-3">
                            {[
                                { label: 'Active Pumps', value: stats?.overview?.activePumps, total: stats?.overview?.totalPumps, color: 'bg-emerald-400', icon: CheckCircle, iconColor: 'text-emerald-400' },
                                { label: 'Trial Pumps', value: stats?.overview?.trialPumps, total: stats?.overview?.totalPumps, color: 'bg-yellow-400', icon: Clock, iconColor: 'text-yellow-400' },
                                { label: 'Suspended', value: stats?.overview?.suspendedPumps, total: stats?.overview?.totalPumps, color: 'bg-red-400', icon: XCircle, iconColor: 'text-red-400' },
                            ].map(({ label, value, total, color, icon: Icon, iconColor }) => (
                                <div key={label} className="flex items-center gap-3">
                                    <Icon className={`w-4 h-4 flex-shrink-0 ${iconColor}`} />
                                    <div className="flex-1">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-slate-400">{label}</span>
                                            <span className="text-white font-semibold">{value || 0}/{total || 0}</span>
                                        </div>
                                        <MiniBar value={value || 0} max={total || 1} color={color} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Alerts: Trials expiring soon ── */}
            {trialPumps.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-2xl flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-yellow-400 font-semibold text-sm">{trialPumps.length} pump{trialPumps.length > 1 ? 's' : ''} on free trial</p>
                        <p className="text-slate-400 text-xs mt-0.5">
                            {trialPumps.map(p => p.name).join(', ')} — consider reaching out to convert to paid plans.
                        </p>
                    </div>
                </motion.div>
            )}

            {/* ── Pumps Table ── */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {/* Table Header */}
                <div className="p-5 border-b border-slate-800 flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                        <h2 className="text-lg font-semibold text-white">All Pumps</h2>
                        {/* Tab filters */}
                        <div className="flex flex-wrap bg-slate-800 rounded-lg p-0.5 gap-0.5 text-xs">
                            {[
                                { key: 'all', label: `All (${pumps.length})` },
                                { key: 'trial', label: `Trial (${trialPumps.length})` },
                                { key: 'suspended', label: `Suspended (${suspendedPumps.length})` },
                            ].map(tab => (
                                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                    className={`px-3 py-1.5 rounded-md font-medium transition-all ${activeTab === tab.key ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'}`}>
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input type="text" placeholder="Search pumps..." value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                        </div>
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500">
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="trial">Trial</option>
                            <option value="suspended">Suspended</option>
                        </select>
                    </div>
                </div>

                {pumpsLoading ? (
                    <div className="p-12 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                    </div>
                ) : filteredPumps.length === 0 ? (
                    <div className="p-12 text-center">
                        <Building2 className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                        <p className="text-slate-500">No pumps found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-800">
                                    <th className="text-left text-xs font-semibold text-slate-400 px-6 py-3">PUMP</th>
                                    <th className="text-left text-xs font-semibold text-slate-400 px-4 py-3">PLAN</th>
                                    <th className="text-left text-xs font-semibold text-slate-400 px-4 py-3">STATUS</th>
                                    <th className="text-left text-xs font-semibold text-slate-400 px-4 py-3">CUSTOMERS</th>
                                    <th className="text-left text-xs font-semibold text-slate-400 px-4 py-3">REVENUE</th>
                                    <th className="text-left text-xs font-semibold text-slate-400 px-4 py-3">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPumps.map((pump) => {
                                    const sc = statusConfig[pump.subscriptionStatus] || statusConfig.active;
                                    const StatusIcon = sc.icon;
                                    const revenue = pump.stats?.revenue || 0;
                                    return (
                                        <tr key={pump._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                                                        style={{ backgroundColor: pump.themeColor || '#f97316' }}>
                                                        {pump.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium text-sm">{pump.name}</p>
                                                        <p className="text-slate-500 text-xs">/join/{pump.slug}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`text-xs px-2.5 py-1 rounded-md font-semibold ${planColors[pump.subscriptionPlan] || 'bg-slate-700 text-slate-300'}`}>
                                                    {pump.subscriptionPlan}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${sc.color}`}>
                                                    <StatusIcon className="w-3 h-3" />{sc.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                                                    <span className="text-white text-sm font-semibold">{pump.stats?.customers || 0}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div>
                                                    <p className="text-white text-sm font-semibold">₹{revenue.toLocaleString('en-IN')}</p>
                                                    <MiniBar value={revenue} max={maxRevenue} color="bg-emerald-500" />
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    {pump.subscriptionStatus === 'suspended' ? (
                                                        <button onClick={() => handleActivate(pump._id)}
                                                            disabled={actionLoading === pump._id + '-activate'}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
                                                            {actionLoading === pump._id + '-activate' ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                                                            Activate
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => handleSuspend(pump._id)}
                                                            disabled={actionLoading === pump._id + '-suspend'}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
                                                            {actionLoading === pump._id + '-suspend' ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                                                            Suspend
                                                        </button>
                                                    )}
                                                    <button onClick={() => {
                                                        setSubscriptionModal(pump);
                                                        setNewPlan(pump.subscriptionPlan);
                                                        setNewStatus(pump.subscriptionStatus);
                                                        setNewRenewalDate(pump.renewalDate ? new Date(pump.renewalDate).toISOString().split('T')[0] : '');
                                                        setNewTrialEndDate(pump.trialEndDate ? new Date(pump.trialEndDate).toISOString().split('T')[0] : '');
                                                    }}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors">
                                                        <Crown className="w-3 h-3" /> Plan
                                                    </button>
                                                    <button onClick={() => handleViewDetails(pump._id)}
                                                        disabled={!!actionLoading}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
                                                        {actionLoading === pump._id + '-view' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />}
                                                        View
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ── Top Performing Pumps ── */}
            {pumps.length > 0 && (
                <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-semibold flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-emerald-400" /> Top Pumps by Revenue
                        </h3>
                    </div>
                    <div className="space-y-3">
                        {[...pumps]
                            .sort((a, b) => (b.stats?.revenue || 0) - (a.stats?.revenue || 0))
                            .slice(0, 5)
                            .map((pump, i) => (
                                <div key={pump._id} className="flex items-center gap-4">
                                    <span className={`text-xs font-bold w-5 text-center ${i === 0 ? 'text-yellow-400' : 'text-slate-500'}`}>
                                        {i + 1}
                                    </span>
                                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                        style={{ backgroundColor: pump.themeColor || '#f97316' }}>
                                        {pump.name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-white font-medium truncate">{pump.name}</span>
                                            <span className="text-emerald-400 font-semibold ml-2 flex-shrink-0">₹{(pump.stats?.revenue || 0).toLocaleString('en-IN')}</span>
                                        </div>
                                        <MiniBar value={pump.stats?.revenue || 0} max={maxRevenue} color="bg-emerald-500" />
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            )}

            {/* ── Subscription Modal ── */}
            {subscriptionModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                                style={{ backgroundColor: subscriptionModal.themeColor || '#f97316' }}>
                                {subscriptionModal.name.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-white font-semibold">Update Subscription</h3>
                                <p className="text-slate-400 text-xs">{subscriptionModal.name}</p>
                            </div>
                        </div>
                        <div className="space-y-2 mb-5">
                            {[
                                { id: 'Starter', price: `₹${getPlanDetails('Starter')?.price || '999'}/mo`, desc: '2 staff · 100 customers' },
                                { id: 'Standard', price: `₹${getPlanDetails('Standard')?.price || '2,499'}/mo`, desc: '10 staff · 500 customers' },
                                { id: 'Enterprise', price: `₹${getPlanDetails('Enterprise')?.price || '4,999'}/mo`, desc: 'Unlimited everything' },
                            ].map(plan => (
                                <button key={plan.id} onClick={() => setNewPlan(plan.id)}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${newPlan === plan.id ? 'border-orange-500 bg-orange-500/10' : 'border-slate-700 hover:border-slate-600'}`}>
                                    <div className="text-left">
                                        <span className={`font-semibold text-sm ${newPlan === plan.id ? 'text-orange-400' : 'text-white'}`}>{plan.id}</span>
                                        <p className="text-slate-500 text-xs">{plan.desc}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-slate-400 text-sm">{plan.price}</span>
                                        {newPlan === plan.id && <CheckCircle className="w-4 h-4 text-orange-400" />}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Status Select */}
                        <div className="mt-4">
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Subscription Status</label>
                            <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors">
                                <option value="trial">Free Trial</option>
                                <option value="active">Active (Paid)</option>
                                <option value="suspended">Suspended</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        {/* Date Picker depending on Status */}
                        {newStatus === 'trial' && (
                            <div className="mt-4 mb-5">
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Trial End Date</label>
                                <input type="date" value={newTrialEndDate} onChange={e => setNewTrialEndDate(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                            </div>
                        )}
                        {newStatus === 'active' && (
                            <div className="mt-4 mb-5">
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Next Billing / Renewal Date</label>
                                <input type="date" value={newRenewalDate} onChange={e => setNewRenewalDate(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                            </div>
                        )}
                        {['suspended', 'cancelled'].includes(newStatus) && <div className="mb-5" />}

                        <div className="flex gap-3">
                            <button onClick={() => setSubscriptionModal(null)}
                                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleUpdateSubscription} disabled={!!actionLoading}
                                className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Plan'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Detailed Pump Info Modal */}
            {detailsModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
                        
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-bold"
                                    style={{ backgroundColor: detailsModal.pump.themeColor || '#f97316' }}>
                                    {detailsModal.pump.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-xl">{detailsModal.pump.name}</h3>
                                    <p className="text-slate-400 text-xs mt-0.5">/join/{detailsModal.pump.slug}</p>
                                </div>
                            </div>
                            <button onClick={() => setDetailsModal(null)} className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Two columns layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* Column 1: Pump & Owner Contact */}
                            <div className="space-y-4">
                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider">Owner & Business Contact</h4>
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-3">
                                    <div className="flex items-start gap-2.5">
                                        <UserCheck className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Owner Name</p>
                                            <p className="text-white text-sm font-medium">{detailsModal.owner?.name || detailsModal.pump.ownerName || '—'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <Mail className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Business Email</p>
                                            <p className="text-white text-sm font-medium break-all">{detailsModal.owner?.email || detailsModal.pump.businessEmail || '—'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <Phone className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Contact Phone</p>
                                            <p className="text-white text-sm font-medium">{detailsModal.pump.phone || '—'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Address</p>
                                            <p className="text-white text-sm font-medium leading-relaxed">
                                                {detailsModal.pump.address || '—'}
                                                {detailsModal.pump.state ? `, ${detailsModal.pump.state}` : ''}
                                                {detailsModal.pump.pincode ? ` - ${detailsModal.pump.pincode}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider pt-2">Subscription Info</h4>
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-400">Plan</span>
                                        <span className={`text-xs px-2.5 py-0.5 rounded-md font-semibold ${planColors[detailsModal.pump.subscriptionPlan] || 'bg-slate-700 text-slate-300'}`}>
                                            {detailsModal.pump.subscriptionPlan}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-400">Status</span>
                                        <span className={`capitalize text-xs px-2.5 py-0.5 rounded-full border font-medium ${
                                            detailsModal.pump.subscriptionStatus === 'active'  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                                            detailsModal.pump.subscriptionStatus === 'trial'   ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                                            detailsModal.pump.subscriptionStatus === 'pending' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' :
                                            'bg-red-500/10 text-red-400 border-red-500/30'
                                        }`}>
                                            {detailsModal.pump.subscriptionStatus}
                                        </span>
                                    </div>
                                    {detailsModal.pump.subscriptionStatus === 'trial' && detailsModal.pump.trialEndDate && (
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-400">Trial Ends</span>
                                            <span className="text-white font-mono">{new Date(detailsModal.pump.trialEndDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                                        </div>
                                    )}
                                    {detailsModal.pump.subscriptionStatus === 'active' && detailsModal.pump.renewalDate && (
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-400">Renewal Date</span>
                                            <span className="text-white font-mono">{new Date(detailsModal.pump.renewalDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Column 2: Business & Regulatory Details */}
                            <div className="space-y-4">
                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider">Regulatory & Business</h4>
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">GST Number</span>
                                        <span className="text-white font-mono uppercase">{detailsModal.pump.gstNumber || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">License Number</span>
                                        <span className="text-white font-mono">{detailsModal.pump.licenseNumber || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Dealership Type</span>
                                        <span className="text-white font-medium">{detailsModal.pump.dealershipType || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Company / Brand</span>
                                        <span className="text-white font-medium">{detailsModal.pump.companyName || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Nozzle Count</span>
                                        <span className="text-white font-medium">{detailsModal.pump.numNozzles || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Operating Hours</span>
                                        <span className="text-white text-xs">
                                            {detailsModal.pump.operatingHours?.is24Hours
                                                ? '24 Hours Open'
                                                : `${detailsModal.pump.operatingHours?.opening || '06:00'} - ${detailsModal.pump.operatingHours?.closing || '22:00'}`
                                            }
                                        </span>
                                    </div>
                                </div>

                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider pt-2">Real-Time Stats</h4>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 text-center">
                                        <p className="text-white text-lg font-bold">{detailsModal.stats?.customers || 0}</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-semibold">Customers</p>
                                    </div>
                                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 text-center">
                                        <p className="text-white text-lg font-bold">{detailsModal.stats?.staff || 0}</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-semibold">Staff</p>
                                    </div>
                                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 text-center">
                                        <p className="text-white text-lg font-bold">{detailsModal.stats?.transactions || 0}</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-semibold">Txns</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Fuel types row */}
                        <div>
                            <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider mb-2">Configured Fuel Types</h4>
                            <div className="flex flex-wrap gap-2">
                                {detailsModal.pump.fuelTypes && detailsModal.pump.fuelTypes.length > 0 ? (
                                    detailsModal.pump.fuelTypes.map(fuel => (
                                        <span key={fuel} className="flex items-center gap-1 text-xs px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-300 rounded-lg">
                                            <Fuel className="w-3.5 h-3.5 text-orange-500" />
                                            {fuel}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-slate-500 text-xs">No fuel types registered</span>
                                )}
                            </div>
                        </div>

                        <div className="flex pt-2 border-t border-slate-800">
                            <button onClick={() => setDetailsModal(null)} className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-sm transition-colors">
                                Close Details
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboard;
