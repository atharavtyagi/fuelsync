import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getCustomers, deleteUser, toggleUserActive, getUserRedemptions, getPumpProfileRequests, approveProfileRequest, rejectProfileRequest } from '../api/transactions';
import {
    User, Search, Filter, X, Smartphone, Mail, Calendar,
    Award, Trash2, CheckCircle, AlertTriangle, Loader2,
    Star, TrendingUp, Users, ToggleLeft, ToggleRight,
    RefreshCw, ChevronLeft, ChevronRight, Eye, Phone,
    MapPin, Clock, Activity, Gift, Shield, Send, ArrowRight, FileEdit,
    Car, Tag
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────
const initials = (name = '') => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

const pointsTier = (pts) => {
    if (pts >= 2000) return { label: 'Platinum', color: '#8b5cf6', bg: 'bg-purple-500/10 border-purple-500/20 text-purple-400' };
    if (pts >= 1000) return { label: 'Gold',     color: '#f59e0b', bg: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' };
    if (pts >= 500)  return { label: 'Silver',   color: '#94a3b8', bg: 'bg-slate-600/20   border-slate-500/30   text-slate-300'  };
    return                  { label: 'Bronze',   color: '#f97316', bg: 'bg-orange-500/10 border-orange-500/20 text-orange-400' };
};

// ── Delete modal ──────────────────────────────────────────────
const DeleteModal = ({ name, onConfirm, onClose }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-white font-bold">Delete Customer?</h3>
            </div>
            <p className="text-slate-400 text-sm mb-1">
                This will permanently remove <span className="text-white font-semibold">"{name}"</span> and all their data.
            </p>
            <p className="text-slate-500 text-xs mb-5">Their loyalty points, transaction history, and account will be deleted.</p>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-sm font-semibold transition-colors">Delete</button>
            </div>
        </motion.div>
    </motion.div>
);

// ── Customer detail drawer ────────────────────────────────────
const CustomerDrawer = ({ customer, onClose, onDelete, onToggle, themeColor }) => {
    const tier = pointsTier(customer.points || 0);
    const ini  = initials(customer.name);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-end p-4"
            onClick={onClose}>
            <motion.div initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }}
                transition={{ type: 'spring', damping: 20 }}
                onClick={e => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm h-full max-h-[calc(100vh-2rem)] overflow-y-auto shadow-2xl flex flex-col">

                {/* Cover */}
                <div className="relative h-32 flex-shrink-0 rounded-t-3xl overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${themeColor}40 0%, ${themeColor}10 60%, #0f172a 100%)` }}>
                    <div className="absolute inset-0 opacity-10"
                        style={{ backgroundImage: `linear-gradient(${themeColor} 1px, transparent 1px), linear-gradient(90deg, ${themeColor} 1px, transparent 1px)`, backgroundSize: '24px 24px' }} />
                    <button onClick={onClose} className="absolute top-4 right-4 p-1.5 bg-black/30 hover:bg-black/50 rounded-xl text-white transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Avatar */}
                <div className="flex-shrink-0 px-6 -mt-10 mb-4">
                    <div className="w-16 h-16 rounded-2xl border-4 border-slate-900 flex items-center justify-center text-2xl font-extrabold text-white shadow-xl"
                        style={{ backgroundColor: themeColor }}>
                        {ini}
                    </div>
                </div>

                <div className="px-6 flex-1">
                    {/* Name + badges */}
                    <div className="mb-5">
                        <h3 className="text-white text-lg font-bold">{customer.name}</h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold border ${tier.bg}`}>
                                <Star className="w-3 h-3 inline mr-1" />{tier.label}
                            </span>
                            <span className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${customer.isActive !== false ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                {customer.isActive !== false ? '● Active' : '● Inactive'}
                            </span>
                        </div>
                    </div>

                    {/* Points hero */}
                    <div className="p-4 rounded-2xl mb-5 text-center" style={{ backgroundColor: themeColor + '15', border: `1px solid ${themeColor}30` }}>
                        <p className="text-3xl font-extrabold text-white">{(customer.points || 0).toLocaleString('en-IN')}</p>
                        <p className="text-slate-400 text-xs mt-0.5">Loyalty Points · ≈ ₹{(customer.points || 0).toLocaleString('en-IN')} value</p>
                    </div>

                    {/* Info rows */}
                    <div className="space-y-2.5 mb-5">
                        {[
                            { icon: Mail,     label: 'Email',   value: customer.email },
                            { icon: Phone,    label: 'Phone',   value: customer.phone || 'Not provided' },
                            { icon: Car,      label: 'Vehicle Number', value: customer.vehicleNumber || 'Not provided' },
                            { icon: Tag,      label: 'Vehicle Type', value: customer.vehicleType || 'Not provided' },
                            { icon: MapPin,   label: 'Address', value: customer.address || 'Not provided' },
                            { icon: Calendar, label: 'Joined',  value: new Date(customer.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                            {
                                icon: Award,
                                label: 'Referred By',
                                value: customer.referredBy && typeof customer.referredBy === 'object' && customer.referredBy.name
                                    ? `${customer.referredBy.name} (${customer.referredBy.email})`
                                    : 'Self'
                            },
                            ...(customer.referredBy && customer.referredBy.name && customer.referralDetails ? [
                                {
                                    icon: Activity,
                                    label: 'Referral Status',
                                    value: (
                                        <div className="space-y-1">
                                            <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded font-semibold border ${
                                                customer.referralDetails.status === 'completed'
                                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                    : 'bg-yellow-500/10 text-yellow-450 border-yellow-500/20'
                                            }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${customer.referralDetails.status === 'completed' ? 'bg-emerald-400' : 'bg-yellow-450 animate-pulse'}`} />
                                                {customer.referralDetails.status === 'completed' ? 'Completed (Bonus Sent)' : 'Pending (Threshold Not Met)'}
                                            </span>
                                            {customer.referralDetails.status === 'pending' && (
                                                <div className="text-[10px] text-slate-400 space-y-0.5 mt-1 font-semibold">
                                                    {customer.referralDetails.requiredLiters > 0 && (
                                                        <p>Liters: {customer.referralDetails.accumulatedLiters.toFixed(1)}L / {customer.referralDetails.requiredLiters}L</p>
                                                    )}
                                                    {customer.referralDetails.requiredAmount > 0 && (
                                                        <p>Amount: ₹{customer.referralDetails.accumulatedAmount.toLocaleString('en-IN')} / ₹{customer.referralDetails.requiredAmount.toLocaleString('en-IN')}</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )
                                }
                            ] : [])
                        ].map(row => (
                            <div key={row.label} className="flex items-start gap-3 p-3 bg-slate-800/50 rounded-xl">
                                <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <row.icon className="w-3.5 h-3.5 text-slate-400" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-slate-500 text-xs">{row.label}</p>
                                    <div className="text-white text-sm font-medium break-words mt-0.5">{row.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="space-y-2.5 pb-6">
                        <button onClick={() => onToggle(customer)}
                            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                                customer.isActive !== false
                                    ? 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border-yellow-500/20'
                                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                            }`}>
                            {customer.isActive !== false ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                            {customer.isActive !== false ? 'Deactivate Account' : 'Activate Account'}
                        </button>
                        <button onClick={() => onDelete(customer)}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all">
                            <Trash2 className="w-4 h-4" /> Delete Customer
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

// ── Main page ─────────────────────────────────────────────────
const Customers = () => {
    const { pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [customers, setCustomers]     = useState([]);
    const [total, setTotal]             = useState(0);
    const [loading, setLoading]         = useState(true);
    const [page, setPage]               = useState(1);
    const [search, setSearch]           = useState('');
    const [debouncedSearch, setDebounced] = useState('');
    const [filterPoints, setFilterPoints] = useState(0);
    const [filterActive, setFilterActive] = useState('all');
    const [filterOpen, setFilterOpen]   = useState(false);
    const [sortBy, setSortBy]           = useState('newest');
    const [selected, setSelected]       = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [success, setSuccess]         = useState('');
    const [activeTab, setActiveTab]     = useState('customers'); // 'customers' | 'requests'
    const [profileRequests, setProfileRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const LIMIT = 10;

    // Debounce search
    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search); setPage(1); }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const fetchCustomers = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await getCustomers({ search: debouncedSearch, page, limit: LIMIT });
            setCustomers(data.customers || data);
            setTotal(data.total || (data.customers || data).length);
        } catch { /**/ }
        finally { setLoading(false); }
    }, [debouncedSearch, page]);

    useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

    const fetchProfileRequests = useCallback(async () => {
        setRequestsLoading(true);
        try {
            const { data } = await getPumpProfileRequests('pending');
            setProfileRequests(data.requests || []);
        } catch { /**/ }
        finally { setRequestsLoading(false); }
    }, []);

    useEffect(() => { fetchProfileRequests(); }, [fetchProfileRequests]);

    const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3500); };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteUser(deleteTarget._id);
            setCustomers(prev => prev.filter(c => c._id !== deleteTarget._id));
            setTotal(t => t - 1);
            if (selected?._id === deleteTarget._id) setSelected(null);
            flash(`${deleteTarget.name} deleted`);
        } catch { /**/ }
        finally { setDeleteTarget(null); }
    };

    const handleToggle = async (customer) => {
        try {
            await toggleUserActive(customer._id);
            const update = c => c._id === customer._id ? { ...c, isActive: !c.isActive } : c;
            setCustomers(prev => prev.map(update));
            if (selected?._id === customer._id) setSelected(p => ({ ...p, isActive: !p.isActive }));
            flash(`${customer.name} ${customer.isActive !== false ? 'deactivated' : 'activated'}`);
        } catch { /**/ }
    };

    // Client-side filter/sort on top of server results
    const displayed = useMemo(() => {
        let list = [...customers];
        if (filterPoints > 0)      list = list.filter(c => (c.points || 0) >= filterPoints);
        if (filterActive !== 'all') list = list.filter(c => filterActive === 'active' ? c.isActive !== false : c.isActive === false);
        if (sortBy === 'points-hi') list.sort((a, b) => (b.points || 0) - (a.points || 0));
        if (sortBy === 'points-lo') list.sort((a, b) => (a.points || 0) - (b.points || 0));
        if (sortBy === 'name')     list.sort((a, b) => a.name.localeCompare(b.name));
        return list;
    }, [customers, filterPoints, filterActive, sortBy]);

    // Stats
    const stats = useMemo(() => ({
        total,
        active:    customers.filter(c => c.isActive !== false).length,
        platinum:  customers.filter(c => (c.points || 0) >= 2000).length,
        avgPoints: customers.length ? Math.round(customers.reduce((s, c) => s + (c.points || 0), 0) / customers.length) : 0,
    }), [customers, total]);

    const totalPages = Math.ceil(total / LIMIT);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Users className="w-6 h-6 text-orange-400" /> Customers
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">{total.toLocaleString('en-IN')} registered customers</p>
                </div>
                <button onClick={() => { fetchCustomers(); fetchProfileRequests(); }}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors self-start">
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
                </button>
            </div>

            {/* Tab switcher */}
            <div className="flex gap-2">
                <button onClick={() => setActiveTab('customers')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        activeTab === 'customers' ? 'text-white' : 'text-slate-400 bg-slate-900 border border-slate-800 hover:text-white'
                    }`}
                    style={activeTab === 'customers' ? { backgroundColor: themeColor } : {}}>
                    <Users className="w-4 h-4" /> Customers
                </button>
                <button onClick={() => { setActiveTab('requests'); fetchProfileRequests(); }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        activeTab === 'requests' ? 'text-white' : 'text-slate-400 bg-slate-900 border border-slate-800 hover:text-white'
                    }`}
                    style={activeTab === 'requests' ? { backgroundColor: themeColor } : {}}>
                    <FileEdit className="w-4 h-4" /> Profile Requests
                    {profileRequests.length > 0 && (
                        <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            {profileRequests.length}
                        </span>
                    )}
                </button>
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

            {/* ── Customers Tab Content ── */}
            {activeTab === 'customers' && (<>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total',       value: total,           icon: Users,     color: '#94a3b8' },
                    { label: 'Active',      value: stats.active,    icon: Activity,  color: '#10b981' },
                    { label: 'Platinum',    value: stats.platinum,  icon: Shield,    color: '#8b5cf6' },
                    { label: 'Avg Points',  value: stats.avgPoints.toLocaleString('en-IN'), icon: Star, color: themeColor },
                ].map(s => (
                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                            <p className="text-slate-400 text-xs font-medium">{s.label}</p>
                        </div>
                        <p className="text-2xl font-extrabold text-white">{s.value}</p>
                    </div>
                ))}
            </div>

            {/* Search + filters */}
            <div className="flex flex-wrap gap-3 items-center">
                {/* Search */}
                <div className="relative flex-1 min-w-[240px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name, email or phone…"
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                    />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
                </div>

                {/* Sort */}
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500">
                    <option value="newest">Newest First</option>
                    <option value="name">Name A–Z</option>
                    <option value="points-hi">Most Points</option>
                    <option value="points-lo">Least Points</option>
                </select>

                {/* Filter dropdown */}
                <div className="relative">
                    <button onClick={() => setFilterOpen(o => !o)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                            (filterPoints > 0 || filterActive !== 'all')
                                ? 'text-white border-transparent'
                                : 'text-slate-400 border-slate-800 bg-slate-900 hover:text-white'
                        }`}
                        style={(filterPoints > 0 || filterActive !== 'all') ? { backgroundColor: themeColor } : {}}>
                        <Filter className="w-4 h-4" />
                        Filter {(filterPoints > 0 || filterActive !== 'all') ? '●' : ''}
                    </button>
                    <AnimatePresence>
                        {filterOpen && (
                            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                className="absolute right-0 top-full mt-2 w-52 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-20 p-3">
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2 px-1">Min Points</p>
                                {[0, 100, 500, 1000, 2000].map(pts => (
                                    <button key={pts} onClick={() => { setFilterPoints(pts); setFilterOpen(false); }}
                                        className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${filterPoints === pts ? 'text-white font-medium' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                                        style={filterPoints === pts ? { backgroundColor: themeColor } : {}}>
                                        {pts === 0 ? 'All customers' : `≥ ${pts.toLocaleString('en-IN')} pts`}
                                    </button>
                                ))}
                                <div className="border-t border-slate-800 my-2" />
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2 px-1">Status</p>
                                {[['all','All'],['active','Active'],['inactive','Inactive']].map(([v, l]) => (
                                    <button key={v} onClick={() => { setFilterActive(v); setFilterOpen(false); }}
                                        className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${filterActive === v ? 'text-white font-medium' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                                        style={filterActive === v ? { backgroundColor: themeColor } : {}}>
                                        {l}
                                    </button>
                                ))}
                                {(filterPoints > 0 || filterActive !== 'all') && (
                                    <button onClick={() => { setFilterPoints(0); setFilterActive('all'); setFilterOpen(false); }}
                                        className="w-full mt-2 text-center px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-400/10 transition-colors border border-red-400/20">
                                        Clear filters
                                    </button>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                    </div>
                ) : displayed.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-slate-600">
                        <Users className="w-10 h-10 mb-3" />
                        <p className="text-white font-medium">No customers found</p>
                        <p className="text-sm mt-1">{search ? 'Try a different search term' : 'Share your join link to get customers'}</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        {['Customer', 'Contact', 'Tier', 'Loyalty Points', 'Status', 'Joined', 'Actions'].map(h => (
                                            <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {displayed.map((c, idx) => {
                                        const tier = pointsTier(c.points || 0);
                                        const ini  = initials(c.name);
                                        return (
                                            <motion.tr key={c._id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.03 }}
                                                className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                                                onClick={() => setSelected(c)}>
                                                {/* Customer */}
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                            style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                            {ini}
                                                        </div>
                                                        <div>
                                                            <p className="text-white text-sm font-semibold">{c.name}</p>
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <p className="text-slate-500 text-xs capitalize">{c.role}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                {/* Contact */}
                                                <td className="px-5 py-4">
                                                    <p className="text-slate-300 text-sm">{c.email}</p>
                                                    <p className="text-slate-500 text-xs mt-0.5">{c.phone || 'No phone'}</p>
                                                </td>
                                                {/* Tier */}
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold border ${tier.bg}`}>
                                                        {tier.label}
                                                    </span>
                                                </td>
                                                {/* Points */}
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-1.5">
                                                        <Star className="w-3.5 h-3.5 text-yellow-400" />
                                                        <span className="text-white font-bold text-sm">{(c.points || 0).toLocaleString('en-IN')}</span>
                                                        <span className="text-slate-500 text-xs">pts</span>
                                                    </div>
                                                </td>
                                                {/* Status */}
                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    <span className={`text-xs px-2.5 py-1 rounded-lg font-medium border flex items-center gap-1.5 w-fit ${c.isActive !== false ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${c.isActive !== false ? 'bg-emerald-400' : 'bg-red-400'}`} />
                                                        {c.isActive !== false ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                {/* Joined */}
                                                <td className="px-5 py-4 whitespace-nowrap text-slate-400 text-xs">
                                                    {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                {/* Actions */}
                                                <td className="px-5 py-4 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                                                    <div className="flex items-center gap-2">
                                                        <button onClick={() => setSelected(c)}
                                                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                                                            <Eye className="w-3.5 h-3.5" /> View
                                                        </button>
                                                        <button onClick={() => handleToggle(c)}
                                                            className={`p-1.5 rounded-lg text-xs transition-all ${c.isActive !== false ? 'text-yellow-400 hover:bg-yellow-400/10' : 'text-emerald-400 hover:bg-emerald-400/10'}`}
                                                            title={c.isActive !== false ? 'Deactivate' : 'Activate'}>
                                                            {c.isActive !== false ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                                                        </button>
                                                        <button onClick={() => setDeleteTarget(c)}
                                                            className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                                            title="Delete">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-800">
                                <p className="text-slate-500 text-sm">
                                    Showing {((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, total)} of {total}
                                </p>
                                <div className="flex gap-2">
                                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 disabled:opacity-40 transition-colors">
                                        <ChevronLeft className="w-4 h-4" /> Prev
                                    </button>
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                                        return (
                                            <button key={p} onClick={() => setPage(p)}
                                                className={`w-8 h-8 rounded-xl text-sm font-medium transition-all ${page === p ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                                                style={page === p ? { backgroundColor: themeColor } : {}}>
                                                {p}
                                            </button>
                                        );
                                    })}
                                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 disabled:opacity-40 transition-colors">
                                        Next <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modals */}
            <AnimatePresence>
                {selected && (
                    <CustomerDrawer customer={selected} themeColor={themeColor}
                        onClose={() => setSelected(null)}
                        onDelete={(c) => { setDeleteTarget(c); setSelected(null); }}
                        onToggle={handleToggle}
                    />
                )}
                {deleteTarget && (
                    <DeleteModal name={deleteTarget.name} onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
                )}
            </AnimatePresence>
            </>)}

            {/* ── Profile Requests Panel ── */}
            {activeTab === 'requests' && (
                <div className="space-y-4">
                    {requestsLoading ? (
                        <div className="flex items-center justify-center h-32">
                            <Loader2 className="w-6 h-6 animate-spin" style={{ color: themeColor }} />
                        </div>
                    ) : profileRequests.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 bg-slate-900 border border-slate-800 rounded-2xl text-slate-600">
                            <FileEdit className="w-10 h-10 mb-3" />
                            <p className="text-white font-medium">No pending profile requests</p>
                            <p className="text-sm mt-1">Customers' change requests will appear here</p>
                        </div>
                    ) : profileRequests.map((req, idx) => (
                        <motion.div key={req._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}
                            className="bg-slate-900 border border-orange-500/30 rounded-2xl p-5 space-y-4">

                            {/* Customer info */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                                        style={{ backgroundColor: themeColor }}>
                                        {initials(req.userId?.name)}
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-sm">{req.userId?.name}</p>
                                        <p className="text-slate-500 text-xs">{req.userId?.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-xl">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span className="text-xs font-medium">Pending</span>
                                </div>
                            </div>

                            {/* Before / After comparison */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="bg-slate-800/50 rounded-xl p-4">
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Values</p>
                                    {Object.entries(req.originalValues || {}).map(([k, v]) => v ? (
                                        <p key={k} className="text-xs text-slate-400 flex gap-2 mt-1">
                                            <span className="text-slate-600 capitalize w-14 flex-shrink-0">{k}:</span>
                                            <span>{v}</span>
                                        </p>
                                    ) : null)}
                                </div>
                                <div className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4">
                                    <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">Requested Changes</p>
                                    {Object.entries(req.requestedChanges || {}).map(([k, v]) => v ? (
                                        <p key={k} className="text-xs text-slate-300 flex gap-2 mt-1">
                                            <span className="text-slate-500 capitalize w-14 flex-shrink-0">{k}:</span>
                                            <span className={req.originalValues?.[k] !== v ? 'text-orange-300 font-semibold' : ''}>{v}</span>
                                        </p>
                                    ) : null)}
                                </div>
                            </div>

                            {/* Submitted date */}
                            <p className="text-slate-600 text-xs">
                                Submitted {new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>

                            {/* Reject reason input */}
                            {rejectingId === req._id && (
                                <div className="space-y-2">
                                    <input
                                        value={rejectReason}
                                        onChange={e => setRejectReason(e.target.value)}
                                        placeholder="Reason for rejection (optional)…"
                                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 transition-colors placeholder-slate-600"
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={() => { setRejectingId(null); setRejectReason(''); }}
                                            className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-sm border border-slate-700 transition-colors">
                                            Cancel
                                        </button>
                                        <button onClick={async () => {
                                            try {
                                                await rejectProfileRequest(req._id, rejectReason);
                                                setProfileRequests(prev => prev.filter(r => r._id !== req._id));
                                                flash('Profile change rejected');
                                            } catch { /**/ }
                                            setRejectingId(null); setRejectReason('');
                                        }}
                                            className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-sm border border-red-500/20 transition-colors font-semibold">
                                            Confirm Reject
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Action buttons */}
                            {rejectingId !== req._id && (
                                <div className="flex gap-3">
                                    <button onClick={() => { setRejectingId(req._id); setRejectReason(''); }}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-sm border border-red-500/20 transition-all font-medium">
                                        <X className="w-4 h-4" /> Reject
                                    </button>
                                    <button onClick={async () => {
                                        try {
                                            await approveProfileRequest(req._id);
                                            setProfileRequests(prev => prev.filter(r => r._id !== req._id));
                                            flash(`Profile change for ${req.userId?.name} approved!`);
                                        } catch (err) { flash(err.response?.data?.message || 'Error approving'); }
                                    }}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 text-white rounded-xl text-sm font-semibold transition-all hover:opacity-90"
                                        style={{ backgroundColor: themeColor }}>
                                        <CheckCircle className="w-4 h-4" /> Approve
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Customers;
