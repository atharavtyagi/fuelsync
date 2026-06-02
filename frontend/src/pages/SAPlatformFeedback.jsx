import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    getAllPlatformFeedback, markPlatformFeedbackRead,
    markAllPlatformFeedbackRead, deletePlatformFeedback
} from '../api/transactions';
import {
    Zap, Star, Search, Filter, Trash2, CheckCircle,
    AlertTriangle, Loader2, RefreshCw, X, ChevronLeft,
    ChevronRight, Eye, EyeOff, BarChart3, Users, MessageSquare
} from 'lucide-react';
import { motion as m } from 'framer-motion';

// ── Rating stars display ──────────────────────────────────────
const Stars = ({ rating, size = 'sm' }) => (
    <div className="flex gap-0.5">
        {[1,2,3,4,5].map(s => (
            <Star key={s} className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'}
                fill={s <= rating ? '#fbbf24' : 'none'}
                stroke={s <= rating ? '#fbbf24' : '#334155'} />
        ))}
    </div>
);

// ── Role badge ────────────────────────────────────────────────
const RoleBadge = ({ role }) => {
    const cfg = {
        owner:    'bg-orange-500/10 text-orange-400 border-orange-500/20',
        staff:    'bg-blue-500/10   text-blue-400   border-blue-500/20',
        customer: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    };
    return (
        <span className={`text-xs px-2 py-0.5 rounded-lg font-semibold border capitalize ${cfg[role] || cfg.customer}`}>
            {role}
        </span>
    );
};

// ── Delete modal ──────────────────────────────────────────────
const DeleteModal = ({ onConfirm, onClose }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-white font-bold">Delete Feedback?</h3>
            </div>
            <p className="text-slate-400 text-sm mb-5">This will permanently delete this platform feedback entry.</p>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-sm font-semibold transition-colors">Delete</button>
            </div>
        </motion.div>
    </motion.div>
);

// ══════════════════════════════════════════════════════════════
//  MAIN PAGE
// ══════════════════════════════════════════════════════════════
const SAPlatformFeedback = () => {
    const [feedbacks,   setFeedbacks]   = useState([]);
    const [stats,       setStats]       = useState({});
    const [total,       setTotal]       = useState(0);
    const [page,        setPage]        = useState(1);
    const [loading,     setLoading]     = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [success,     setSuccess]     = useState('');

    const [search,      setSearch]      = useState('');
    const [filterRole,  setFilterRole]  = useState('all');
    const [filterRating, setFilterRating] = useState('all');
    const [filterUnread, setFilterUnread] = useState(false);

    const LIMIT = 12;
    const themeColor = '#f97316';

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = {
                page, limit: LIMIT,
                excludeIssues: 'true',
                ...(filterRole !== 'all'   && { role: filterRole }),
                ...(filterRating !== 'all' && { rating: filterRating }),
                ...(filterUnread           && { unread: 'true' }),
            };
            const { data } = await getAllPlatformFeedback(params);
            setFeedbacks(data.feedbacks || []);
            setTotal(data.total || 0);
            setStats(data.stats || {});
        } catch { /**/ }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, [page, filterRole, filterRating, filterUnread]);

    const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3500); };

    const handleMarkRead = async (id) => {
        try {
            await markPlatformFeedbackRead(id);
            setFeedbacks(prev => prev.map(f => f._id === id ? { ...f, isRead: true } : f));
        } catch { /**/ }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllPlatformFeedbackRead();
            setFeedbacks(prev => prev.map(f => ({ ...f, isRead: true })));
            flash('All marked as read');
        } catch { /**/ }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deletePlatformFeedback(deleteTarget);
            setFeedbacks(prev => prev.filter(f => f._id !== deleteTarget));
            setTotal(t => t - 1);
            flash('Feedback deleted');
        } catch { /**/ }
        finally { setDeleteTarget(null); }
    };

    // Client-side search
    const displayed = useMemo(() => {
        if (!search) return feedbacks;
        const q = search.toLowerCase();
        return feedbacks.filter(f =>
            f.userId?.name?.toLowerCase().includes(q) ||
            f.userId?.email?.toLowerCase().includes(q) ||
            f.comment?.toLowerCase().includes(q) ||
            f.pumpId?.name?.toLowerCase().includes(q)
        );
    }, [feedbacks, search]);

    const totalPages = Math.ceil(total / LIMIT);
    const avgColor = stats.avgRating >= 4 ? '#10b981' : stats.avgRating >= 3 ? '#f59e0b' : '#ef4444';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Zap className="w-6 h-6 text-orange-400" /> Platform Feedback
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Feedback about FuelSync from owners & customers — {total.toLocaleString('en-IN')} total
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchData}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    {stats.unreadCount > 0 && (
                        <button onClick={handleMarkAllRead}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                            <Eye className="w-4 h-4" /> Mark all read
                        </button>
                    )}
                </div>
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

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Feedback', value: stats.totalFeedback || 0, icon: MessageSquare, color: themeColor },
                    { label: 'Avg Rating',     value: stats.avgRating ? `${stats.avgRating} ★` : '—', icon: Star, color: avgColor },
                    { label: 'Unread',         value: stats.unreadCount || 0, icon: EyeOff, color: '#f59e0b' },
                    { label: 'This Page',      value: displayed.length, icon: BarChart3, color: '#3b82f6' },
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

            {/* Rating breakdown bar */}
            {stats.ratingBreakdown?.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-white font-semibold text-sm mb-4">Rating Breakdown</h3>
                    <div className="space-y-2.5">
                        {[5,4,3,2,1].map(r => {
                            const found = stats.ratingBreakdown?.find(b => b._id === r);
                            const count = found?.count || 0;
                            const pct   = stats.totalFeedback ? (count / stats.totalFeedback) * 100 : 0;
                            return (
                                <div key={r} className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 w-16 flex-shrink-0">
                                        <span className="text-slate-400 text-xs">{r}</span>
                                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                    </div>
                                    <div className="flex-1 bg-slate-800 rounded-full h-2">
                                        <motion.div className="h-2 rounded-full" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
                                            style={{ backgroundColor: r >= 4 ? '#10b981' : r === 3 ? '#f59e0b' : '#ef4444' }} />
                                    </div>
                                    <span className="text-slate-400 text-xs w-8 text-right">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                {/* Search */}
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name, email, comment…"
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                    />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
                </div>

                {/* Role filter */}
                <div className="flex gap-1.5">
                    {[['all','All'],['owner','Owners'],['customer','Customers'],['staff','Staff']].map(([v,l]) => (
                        <button key={v} onClick={() => { setFilterRole(v); setPage(1); }}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${filterRole === v ? 'text-white border-transparent' : 'text-slate-400 border-slate-800 bg-slate-900 hover:text-white'}`}
                            style={filterRole === v ? { backgroundColor: themeColor } : {}}>
                            {l}
                        </button>
                    ))}
                </div>

                {/* Rating filter */}
                <div className="flex flex-wrap gap-1.5">
                    {[['all','All'],['5','5★'],['4','4★'],['3','3★'],['2','2★'],['1','1★']].map(([v,l]) => (
                        <button key={v} onClick={() => { setFilterRating(v); setPage(1); }}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${filterRating === v ? 'text-white border-transparent' : 'text-slate-400 border-slate-800 bg-slate-900 hover:text-white'}`}
                            style={filterRating === v ? { backgroundColor: '#f59e0b' } : {}}>
                            {l}
                        </button>
                    ))}
                </div>

                {/* Unread toggle */}
                <button onClick={() => { setFilterUnread(u => !u); setPage(1); }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all border ${filterUnread ? 'text-white border-transparent bg-orange-500' : 'text-slate-400 border-slate-800 bg-slate-900 hover:text-white'}`}>
                    <EyeOff className="w-3.5 h-3.5" /> Unread only
                    {stats.unreadCount > 0 && <span className="bg-white/20 text-white text-[10px] px-1.5 rounded-full">{stats.unreadCount}</span>}
                </button>
            </div>

            {/* Feedback cards grid */}
            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                </div>
            ) : displayed.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-slate-600 bg-slate-900 border border-slate-800 rounded-2xl">
                    <MessageSquare className="w-10 h-10 mb-3" />
                    <p className="text-white font-medium">No platform feedback yet</p>
                    <p className="text-sm mt-1">Feedback from owners and customers will appear here</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {displayed.map((fb, idx) => (
                        <motion.div key={fb._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}
                            className={`bg-slate-900 border rounded-2xl p-5 flex flex-col gap-3 transition-all ${!fb.isRead ? 'border-orange-500/30' : 'border-slate-800'}`}>

                            {/* Top row: user + role + unread dot */}
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                        style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                        {fb.userId?.name?.charAt(0)?.toUpperCase() || '?'}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-white font-semibold text-sm truncate">{fb.userId?.name || 'Unknown'}</p>
                                        <p className="text-slate-500 text-xs truncate">{fb.userId?.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                    {!fb.isRead && <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />}
                                    <RoleBadge role={fb.userRole} />
                                </div>
                            </div>

                            {/* Stars + category */}
                            <div className="flex items-center justify-between">
                                <Stars rating={fb.rating} />
                                <span className="text-xs text-slate-500 px-2 py-0.5 bg-slate-800 rounded-lg border border-slate-700">{fb.category}</span>
                            </div>

                            {/* Comment */}
                            <p className="text-slate-300 text-sm leading-relaxed line-clamp-3 flex-1">{fb.comment}</p>

                            {/* Pump + date */}
                            <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-800">
                                <span>{fb.pumpId?.name || (fb.userRole === 'owner' ? 'Pump Owner' : 'App User')}</span>
                                <span>{new Date(fb.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                {!fb.isRead && (
                                    <button onClick={() => handleMarkRead(fb._id)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors">
                                        <Eye className="w-3.5 h-3.5" /> Mark Read
                                    </button>
                                )}
                                <button onClick={() => setDeleteTarget(fb._id)}
                                    className={`${!fb.isRead ? '' : 'flex-1'} flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/20 transition-colors`}>
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-slate-500 text-sm">Page {page} of {totalPages} · {total} entries</p>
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

            {/* Modals */}
            <AnimatePresence>
                {deleteTarget && <DeleteModal onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />}
            </AnimatePresence>
        </div>
    );
};

export default SAPlatformFeedback;
