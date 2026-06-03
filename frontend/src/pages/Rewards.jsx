import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getRedemptions, getUserRedemptions, requestRedemption, updateRedemptionStatus } from '../api/transactions';
import {
    Gift, Award, TrendingUp, Clock, Check, X,
    Loader2, Search, Filter, Star, ArrowRight,
    CheckCircle, AlertTriangle, Users, Coins,
    RefreshCw, ChevronDown, IndianRupee, Zap
} from 'lucide-react';

// ── Status config ─────────────────────────────────────────────
const STATUS_CFG = {
    pending:  { label: 'Pending',  bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', dot: 'bg-yellow-400' },
    approved: { label: 'Approved', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
    rejected: { label: 'Rejected', bg: 'bg-red-500/10',     text: 'text-red-400',    border: 'border-red-500/20',    dot: 'bg-red-400'     },
};

// ── Owner / Staff view ────────────────────────────────────────
function OwnerView({ themeColor }) {
    const { user } = useAuth();
    const isOwner = user?.role === 'owner';
    const [redemptions, setRedemptions] = useState([]);
    const [loading, setLoading]         = useState(true);
    const [processing, setProcessing]   = useState(null);
    const [search, setSearch]           = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [success, setSuccess]         = useState('');
    const [error, setError]             = useState('');

    const fetch = async () => {
        setLoading(true);
        try {
            const { data } = await getRedemptions();
            setRedemptions(Array.isArray(data) ? data : []);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    };

    useEffect(() => { fetch(); }, []);

    const flash = (msg, isError = false) => {
        isError ? setError(msg) : setSuccess(msg);
        setTimeout(() => isError ? setError('') : setSuccess(''), 3500);
    };

    const handleAction = async (id, status) => {
        setProcessing(id + status);
        try {
            await updateRedemptionStatus(id, status);
            setRedemptions(prev => prev.map(r =>
                r._id === id ? { ...r, status, processedDate: new Date().toISOString() } : r
            ));
            flash(`Redemption ${status} successfully`);
        } catch (e) {
            flash(e.response?.data?.message || 'Failed to update', true);
        } finally { setProcessing(null); }
    };

    // Stats
    const stats = useMemo(() => ({
        total:    redemptions.length,
        pending:  redemptions.filter(r => r.status === 'pending').length,
        approved: redemptions.filter(r => r.status === 'approved').length,
        points:   redemptions.filter(r => r.status === 'approved').reduce((s, r) => s + r.points, 0),
    }), [redemptions]);

    // Filtered list
    const filtered = useMemo(() => redemptions.filter(r => {
        const matchSearch = !search ||
            r.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
            r.userId?.email?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || r.status === filterStatus;
        return matchSearch && matchStatus;
    }), [redemptions, search, filterStatus]);

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Gift className="w-6 h-6 text-orange-400" /> Rewards & Redemption
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage customer loyalty redemption requests</p>
                </div>
                <button onClick={fetch}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors self-start">
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
                </button>
            </div>

            {/* Alerts */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
                {error && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                        <p className="text-red-400 text-sm font-medium">{error}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Requests', value: stats.total,    icon: Clock,         color: '#94a3b8' },
                    { label: 'Pending',         value: stats.pending,  icon: AlertTriangle, color: '#f59e0b' },
                    { label: 'Approved',        value: stats.approved, icon: CheckCircle,   color: '#10b981' },
                    { label: 'Points Redeemed', value: stats.points.toLocaleString('en-IN'), icon: Zap, color: themeColor },
                ].map(s => (
                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">{s.label}</p>
                        </div>
                        <p className="text-2xl font-extrabold text-white">{s.value}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by customer name or email…"
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                    />
                </div>
                <div className="flex gap-1.5">
                    {['all', 'pending', 'approved', 'rejected'].map(s => (
                        <button key={s} onClick={() => setFilterStatus(s)}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border capitalize ${
                                filterStatus === s ? 'text-white border-transparent' : 'text-slate-400 border-slate-800 bg-slate-900 hover:border-slate-700 hover:text-white'
                            }`}
                            style={filterStatus === s ? { backgroundColor: themeColor } : {}}>
                            {s === 'all' ? 'All' : s}
                            {s === 'pending' && stats.pending > 0 && (
                                <span className="ml-1.5 bg-yellow-500 text-black text-[10px] font-bold px-1.5 rounded-full">{stats.pending}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-600">
                        <Gift className="w-10 h-10 mb-2" />
                        <p className="text-white text-sm font-medium">No redemption requests</p>
                        <p className="text-xs mt-1">
                            {redemptions.length === 0 ? 'Requests will appear when customers redeem points' : 'No requests match your filters'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-800">
                                    {['Customer', 'Points', 'Value', 'Status', 'Requested', 'Processed', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {filtered.map((item, idx) => {
                                    const cfg = STATUS_CFG[item.status] || STATUS_CFG.pending;
                                    const initials = item.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
                                    return (
                                        <motion.tr key={item._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.03 }}
                                            className="hover:bg-slate-800/40 transition-colors">
                                            {/* Customer */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                        style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <p className="text-white text-sm font-medium">{item.userId?.name || '—'}</p>
                                                        <p className="text-slate-500 text-xs">{item.userId?.email || ''}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            {/* Points */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5">
                                                    <Star className="w-3.5 h-3.5 text-yellow-400" />
                                                    <span className="text-white font-bold text-sm">{item.points.toLocaleString('en-IN')}</span>
                                                </div>
                                            </td>
                                            {/* ₹ Value */}
                                            <td className="px-5 py-4">
                                                <span className="text-slate-300 text-sm">₹{item.points.toLocaleString('en-IN')}</span>
                                            </td>
                                            {/* Status */}
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                                    {cfg.label}
                                                </span>
                                            </td>
                                            {/* Dates */}
                                            <td className="px-5 py-4 text-slate-400 text-xs">
                                                {new Date(item.requestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="px-5 py-4 text-slate-500 text-xs">
                                                {item.processedDate
                                                    ? new Date(item.processedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                                                    : '—'}
                                            </td>
                                            {/* Actions */}
                                            <td className="px-5 py-4">
                                                {item.status === 'pending' ? (
                                                    isOwner ? (
                                                        <div className="flex gap-2">
                                                            <button onClick={() => handleAction(item._id, 'approved')}
                                                                disabled={!!processing}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-medium border border-emerald-500/20 transition-all disabled:opacity-50">
                                                                {processing === item._id + 'approved'
                                                                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                    : <Check className="w-3.5 h-3.5" />} Approve
                                                            </button>
                                                            <button onClick={() => handleAction(item._id, 'rejected')}
                                                                disabled={!!processing}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-medium border border-red-500/20 transition-all disabled:opacity-50">
                                                                {processing === item._id + 'rejected'
                                                                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                    : <X className="w-3.5 h-3.5" />} Reject
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-500 text-xs">Pending Owner Approval</span>
                                                    )
                                                ) : (
                                                    <span className="text-slate-600 text-xs">Processed</span>
                                                )}
                                            </td>
                                        </motion.tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Info box */}
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-start gap-3">
                <IndianRupee className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="text-white text-sm font-medium">1 Point = ₹1 value</p>
                    <p className="text-slate-400 text-xs mt-0.5">Approving a request deducts points from the customer's balance. Rejected requests do not affect their balance.</p>
                </div>
            </div>
        </div>
    );
}

// ── Customer view ─────────────────────────────────────────────
function CustomerView({ themeColor }) {
    const { user, refreshUser } = useAuth();
    const [redemptions, setRedemptions] = useState([]);
    const [loading, setLoading]         = useState(true);
    const [points, setPoints]           = useState('');
    const [submitting, setSubmitting]   = useState(false);
    const [success, setSuccess]         = useState('');
    const [error, setError]             = useState('');

    const fetch = async () => {
        try {
            const { data } = await getUserRedemptions(user._id);
            setRedemptions(Array.isArray(data) ? data : []);
        } catch { /**/ }
        finally { setLoading(false); }
    };

    useEffect(() => { fetch(); }, []);

    const pointsNum   = Number(points);
    const userPoints  = user?.points || 0;
    const rupeeValue  = pointsNum || 0;
    const isValid     = pointsNum >= 100 && pointsNum <= userPoints;

    const handleRedeem = async (e) => {
        e.preventDefault();
        setError('');
        if (!isValid) { setError(pointsNum < 100 ? 'Minimum 100 points required' : 'Insufficient points'); return; }
        setSubmitting(true);
        try {
            await requestRedemption({ userId: user._id, points: pointsNum });
            await refreshUser();
            setPoints('');
            fetch();
            setSuccess('Redemption request submitted! You\'ll be notified once approved.');
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit request');
        } finally { setSubmitting(false); }
    };

    const pending   = redemptions.filter(r => r.status === 'pending').length;
    const approved  = redemptions.filter(r => r.status === 'approved').reduce((s, r) => s + r.points, 0);

    return (
        <div className="space-y-6 max-w-3xl">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Gift className="w-6 h-6 text-orange-400" /> Rewards & Redemption
                </h1>
                <p className="text-slate-400 text-sm mt-1">Convert your loyalty points into real cash value</p>
            </div>

            {/* Alerts */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
                {error && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                        <p className="text-red-400 text-sm font-medium">{error}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { label: 'Available Points', value: userPoints.toLocaleString('en-IN'), icon: Star,         color: '#f59e0b', sub: `≈ ₹${userPoints.toLocaleString('en-IN')} value` },
                    { label: 'Redeemed',          value: approved.toLocaleString('en-IN'),  icon: CheckCircle,  color: '#10b981', sub: 'points approved' },
                    { label: 'Pending',           value: pending,                            icon: Clock,        color: '#f97316', sub: 'awaiting approval' },
                ].map(s => (
                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                            <p className="text-slate-400 text-xs font-medium">{s.label}</p>
                        </div>
                        <p className="text-2xl font-extrabold text-white">{s.value}</p>
                        <p className="text-slate-500 text-xs mt-0.5">{s.sub}</p>
                    </div>
                ))}
            </div>

            {/* Redemption form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-white font-bold mb-5 flex items-center gap-2">
                    <Gift className="w-4 h-4 text-orange-400" /> Redeem Points
                </h3>
                <form onSubmit={handleRedeem} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                            Points to Redeem
                        </label>
                        <div className="relative">
                            <Star className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-yellow-400" />
                            <input type="number" min={100} max={userPoints} step={1}
                                value={points}
                                onChange={e => setPoints(e.target.value)}
                                placeholder="Enter points (min 100)"
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-10 pr-32 py-3 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500"
                            />
                            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                                Max: <span className="text-white font-semibold">{userPoints.toLocaleString('en-IN')}</span>
                            </div>
                        </div>

                        {/* Quick select buttons */}
                        <div className="flex flex-wrap gap-2 mt-2.5">
                            {[100, 250, 500, userPoints].filter((v, i, a) => a.indexOf(v) === i && v <= userPoints && v > 0).map(v => (
                                <button key={v} type="button" onClick={() => setPoints(String(v))}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                        Number(points) === v
                                            ? 'text-white border-transparent'
                                            : 'text-slate-400 border-slate-700 bg-slate-800 hover:text-white'
                                    }`}
                                    style={Number(points) === v ? { backgroundColor: themeColor } : {}}>
                                    {v === userPoints ? 'All' : v.toLocaleString('en-IN')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Value preview */}
                    {pointsNum > 0 && (
                        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-xl border flex items-center gap-3 ${
                                isValid
                                    ? 'bg-emerald-500/5 border-emerald-500/20'
                                    : 'bg-red-500/5 border-red-500/20'
                            }`}>
                            <IndianRupee className={`w-5 h-5 flex-shrink-0 ${isValid ? 'text-emerald-400' : 'text-red-400'}`} />
                            <div>
                                <p className={`font-bold text-sm ${isValid ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {isValid
                                        ? `₹${rupeeValue.toLocaleString('en-IN')} cash value`
                                        : pointsNum < 100 ? `Need ${100 - pointsNum} more points (min 100)` : `Only ${userPoints} points available`
                                    }
                                </p>
                                {isValid && <p className="text-slate-500 text-xs mt-0.5">You'll have {(userPoints - pointsNum).toLocaleString('en-IN')} points remaining</p>}
                            </div>
                        </motion.div>
                    )}

                    <button type="submit" disabled={submitting || !isValid}
                        className="w-full py-3 rounded-xl text-white font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90 shadow-lg"
                        style={{ backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}35` }}>
                        {submitting
                            ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
                            : <><Gift className="w-4 h-4" /> Request Redemption</>
                        }
                    </button>
                </form>

                <div className="mt-5 p-4 bg-slate-800/60 rounded-xl flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-400 space-y-0.5">
                        <p>• Minimum redemption is <span className="text-white">100 points</span></p>
                        <p>• 1 Point = <span className="text-white">₹1</span> value</p>
                        <p>• Requests are typically approved within <span className="text-white">24 hours</span></p>
                        <p>• Points are deducted only after approval</p>
                    </div>
                </div>
            </div>

            {/* History */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                        <Clock className="w-4 h-4 text-orange-400" /> Redemption History
                    </h3>
                    <span className="text-slate-500 text-xs">{redemptions.length} requests</span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-32">
                        <Loader2 className="w-6 h-6 animate-spin" style={{ color: themeColor }} />
                    </div>
                ) : redemptions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-slate-600">
                        <Gift className="w-8 h-8 mb-2" />
                        <p className="text-sm text-white">No redemption history yet</p>
                        <p className="text-xs mt-0.5">Submit your first redemption request above</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-800">
                        {redemptions.map((item, idx) => {
                            const cfg = STATUS_CFG[item.status] || STATUS_CFG.pending;
                            return (
                                <motion.div key={item._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    transition={{ delay: idx * 0.04 }}
                                    className="flex items-center justify-between px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${cfg.bg} border ${cfg.border}`}>
                                            {item.status === 'approved' ? <Check className={`w-4 h-4 ${cfg.text}`} />
                                                : item.status === 'rejected' ? <X className={`w-4 h-4 ${cfg.text}`} />
                                                : <Clock className={`w-4 h-4 ${cfg.text}`} />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="text-white font-semibold text-sm">{item.points.toLocaleString('en-IN')} pts</p>
                                                <span className="text-slate-500 text-xs">= ₹{item.points.toLocaleString('en-IN')}</span>
                                            </div>
                                            <p className="text-slate-500 text-xs mt-0.5">
                                                {new Date(item.requestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                {item.processedDate && ` · Processed ${new Date(item.processedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                                        {cfg.label}
                                    </span>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Router ────────────────────────────────────────────────────
const Rewards = () => {
    const { user, pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';
    const isAdmin = user?.role === 'owner' || user?.role === 'staff';

    return isAdmin ? <OwnerView themeColor={themeColor} /> : <CustomerView themeColor={themeColor} />;
};

export default Rewards;
