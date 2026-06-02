import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getFeedback, deleteFeedback, markFeedbackRead } from '../api/transactions';
import {
    Star, User, MessageSquare, Trash2, CheckCircle,
    Filter, Search, TrendingUp, Eye, EyeOff,
    ThumbsUp, ThumbsDown, Loader2, BarChart3,
    RefreshCw, AlertTriangle, X, ChevronDown
} from 'lucide-react';

// ── Config ────────────────────────────────────────────────────
const CATEGORY_COLORS = {
    Service:       { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
    App:           { bg: 'bg-purple-500/10',  text: 'text-purple-400',  border: 'border-purple-500/20'  },
    'Fuel Quality':{ bg: 'bg-orange-500/10',  text: 'text-orange-400',  border: 'border-orange-500/20'  },
    Other:         { bg: 'bg-slate-700',      text: 'text-slate-400',   border: 'border-slate-600'      },
};

const ratingLabel = r => ['', 'Very Poor', 'Poor', 'Okay', 'Good', 'Excellent'][r] || '';
const ratingColor = r => r >= 4 ? 'text-emerald-400' : r === 3 ? 'text-yellow-400' : 'text-red-400';

// ── StarRating display ───────────────────────────────────────
const StarRow = ({ rating, size = 'sm' }) => (
    <div className="flex items-center gap-0.5">
        {[1,2,3,4,5].map(i => (
            <Star key={i}
                className={`${size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'} ${i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-700'}`}
            />
        ))}
    </div>
);

// ── Delete confirm modal ─────────────────────────────────────
function DeleteModal({ onConfirm, onClose }) {
    return (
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
                    <h3 className="text-white font-bold">Delete Feedback?</h3>
                </div>
                <p className="text-slate-400 text-sm mb-5">This action cannot be undone. The feedback will be permanently removed.</p>
                <div className="flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                        Cancel
                    </button>
                    <button onClick={onConfirm}
                        className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-sm font-semibold transition-colors">
                        Delete
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ── Main page ────────────────────────────────────────────────
const Feedback = () => {
    const { pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [feedbacks, setFeedbacks]     = useState([]);
    const [loading, setLoading]         = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [search, setSearch]           = useState('');
    const [filterRating, setFilterRating] = useState('all'); // 'all' | '5'|'4'|'3'|'2'|'1'
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterRead, setFilterRead]   = useState('all'); // 'all'|'unread'|'read'
    const [expanded, setExpanded]       = useState(null);

    const fetchFeedback = async () => {
        setLoading(true);
        try {
            const { data } = await getFeedback();
            setFeedbacks(Array.isArray(data) ? data : []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchFeedback(); }, []);

    // Mark as read when expanded
    const handleExpand = async (id) => {
        if (expanded === id) { setExpanded(null); return; }
        setExpanded(id);
        const fb = feedbacks.find(f => f._id === id);
        if (fb && !fb.isRead) {
            try {
                await markFeedbackRead(id);
                setFeedbacks(prev => prev.map(f => f._id === id ? { ...f, isRead: true } : f));
            } catch { /* ignore */ }
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteFeedback(deleteTarget);
            setFeedbacks(prev => prev.filter(f => f._id !== deleteTarget));
        } catch (e) { console.error(e); }
        finally { setDeleteTarget(null); }
    };

    const handleMarkAllRead = async () => {
        const unread = feedbacks.filter(f => !f.isRead);
        await Promise.allSettled(unread.map(f => markFeedbackRead(f._id)));
        setFeedbacks(prev => prev.map(f => ({ ...f, isRead: true })));
    };

    // ── Stats ─────────────────────────────────────────────────
    const stats = useMemo(() => {
        if (!feedbacks.length) return { avg: 0, total: 0, unread: 0, dist: {} };
        const avg   = feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length;
        const unread = feedbacks.filter(f => !f.isRead).length;
        const dist  = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        feedbacks.forEach(f => { dist[f.rating] = (dist[f.rating] || 0) + 1; });
        return { avg, total: feedbacks.length, unread, dist };
    }, [feedbacks]);

    // ── Filter / search ──────────────────────────────────────
    const filtered = useMemo(() => {
        return feedbacks.filter(f => {
            const matchSearch = !search ||
                f.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
                f.comment?.toLowerCase().includes(search.toLowerCase());
            const matchRating = filterRating === 'all' || String(f.rating) === filterRating;
            const matchCat    = filterCategory === 'all' || f.category === filterCategory;
            const matchRead   = filterRead === 'all' || (filterRead === 'unread' ? !f.isRead : f.isRead);
            return matchSearch && matchRating && matchCat && matchRead;
        });
    }, [feedbacks, search, filterRating, filterCategory, filterRead]);

    const unreadCount = stats.unread;
    const categories  = ['all', 'Service', 'App', 'Fuel Quality', 'Other'];

    return (
        <div className="space-y-6">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <MessageSquare className="w-6 h-6 text-orange-400" />
                        Customer Feedback
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {stats.total} total · {unreadCount > 0
                            ? <span className="text-orange-400 font-medium">{unreadCount} unread</span>
                            : <span className="text-emerald-400">All read</span>}
                    </p>
                </div>
                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                            <CheckCircle className="w-4 h-4" /> Mark all read
                        </button>
                    )}
                    <button onClick={fetchFeedback}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
                    </button>
                </div>
            </div>

            {/* ── Summary Cards ── */}
            {stats.total > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Avg Rating */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Star className="w-4 h-4 text-yellow-400" />
                            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">Avg Rating</p>
                        </div>
                        <p className={`text-3xl font-extrabold ${ratingColor(Math.round(stats.avg))}`}>
                            {stats.avg.toFixed(1)}
                        </p>
                        <StarRow rating={Math.round(stats.avg)} />
                        <p className="text-slate-500 text-xs mt-1">{ratingLabel(Math.round(stats.avg))}</p>
                    </div>

                    {/* Total */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <MessageSquare className="w-4 h-4 text-blue-400" />
                            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">Total</p>
                        </div>
                        <p className="text-3xl font-extrabold text-white">{stats.total}</p>
                        <p className="text-slate-500 text-xs mt-1">feedback received</p>
                    </div>

                    {/* Positive */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <ThumbsUp className="w-4 h-4 text-emerald-400" />
                            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">Positive</p>
                        </div>
                        <p className="text-3xl font-extrabold text-emerald-400">
                            {((( (stats.dist[4] || 0) + (stats.dist[5] || 0)) / stats.total) * 100).toFixed(0)}%
                        </p>
                        <p className="text-slate-500 text-xs mt-1">rated 4★ or 5★</p>
                    </div>

                    {/* Unread */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Eye className="w-4 h-4 text-orange-400" />
                            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">Unread</p>
                        </div>
                        <p className={`text-3xl font-extrabold ${unreadCount > 0 ? 'text-orange-400' : 'text-white'}`}>
                            {unreadCount}
                        </p>
                        <p className="text-slate-500 text-xs mt-1">need your attention</p>
                    </div>
                </div>
            )}

            {/* ── Rating Distribution ── */}
            {stats.total > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <BarChart3 className="w-4 h-4 text-orange-400" />
                        <h3 className="text-white font-semibold text-sm">Rating Distribution</h3>
                    </div>
                    <div className="space-y-2">
                        {[5,4,3,2,1].map(r => {
                            const count = stats.dist[r] || 0;
                            const pct   = stats.total ? (count / stats.total) * 100 : 0;
                            return (
                                <button key={r} onClick={() => setFilterRating(filterRating === String(r) ? 'all' : String(r))}
                                    className="w-full flex items-center gap-3 group hover:bg-slate-800/50 rounded-lg px-2 py-1 transition-colors">
                                    <div className="flex items-center gap-1 w-14 flex-shrink-0">
                                        <span className="text-slate-400 text-xs w-3">{r}</span>
                                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                    </div>
                                    <div className="flex-1 bg-slate-800 rounded-full h-2">
                                        <div className="h-2 rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%`, backgroundColor: r >= 4 ? '#10b981' : r === 3 ? '#f59e0b' : '#ef4444' }} />
                                    </div>
                                    <span className="text-slate-400 text-xs w-8 text-right">{count}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Filters ── */}
            <div className="flex flex-wrap gap-3 items-center">
                {/* Search */}
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name or comment…"
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                            <X className="w-4 h-4 text-slate-500 hover:text-white" />
                        </button>
                    )}
                </div>

                {/* Category filter */}
                <div className="flex gap-1.5 flex-wrap">
                    {categories.map(cat => (
                        <button key={cat} onClick={() => setFilterCategory(cat)}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
                                filterCategory === cat
                                    ? 'text-white border-transparent'
                                    : 'text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white bg-slate-900'
                            }`}
                            style={filterCategory === cat ? { backgroundColor: themeColor, borderColor: themeColor } : {}}>
                            {cat === 'all' ? 'All Categories' : cat}
                        </button>
                    ))}
                </div>

                {/* Read filter */}
                <div className="flex gap-1.5">
                    {[['all','All'],['unread','Unread'],['read','Read']].map(([val, lbl]) => (
                        <button key={val} onClick={() => setFilterRead(val)}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
                                filterRead === val
                                    ? 'text-white border-transparent'
                                    : 'text-slate-400 border-slate-800 hover:border-slate-700 bg-slate-900'
                            }`}
                            style={filterRead === val ? { backgroundColor: themeColor } : {}}>
                            {lbl}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Feedback List ── */}
            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-600">
                    <MessageSquare className="w-12 h-12 mb-3" />
                    <p className="text-white font-medium mb-1">
                        {feedbacks.length === 0 ? 'No feedback received yet' : 'No feedback matches your filters'}
                    </p>
                    <p className="text-sm">
                        {feedbacks.length === 0
                            ? 'Customer feedback will appear here once they submit it via your join link'
                            : 'Try adjusting your search or filter criteria'}
                    </p>
                    {(search || filterRating !== 'all' || filterCategory !== 'all' || filterRead !== 'all') && (
                        <button onClick={() => { setSearch(''); setFilterRating('all'); setFilterCategory('all'); setFilterRead('all'); }}
                            className="mt-3 text-orange-400 text-sm hover:underline">
                            Clear all filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    <p className="text-slate-500 text-xs px-1">{filtered.length} of {feedbacks.length} feedback</p>
                    <AnimatePresence>
                        {filtered.map((item, idx) => {
                            const catCfg    = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other;
                            const isOpen    = expanded === item._id;
                            const initials  = item.user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || '?';

                            return (
                                <motion.div key={item._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ delay: idx * 0.04 }}
                                    className={`bg-slate-900 border rounded-2xl transition-all duration-200 overflow-hidden ${
                                        !item.isRead ? 'border-orange-500/30' : 'border-slate-800 hover:border-slate-700'
                                    }`}>

                                    {/* Collapsed row */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 cursor-pointer"
                                        onClick={() => handleExpand(item._id)}>

                                        <div className="flex items-center gap-3 min-w-0">
                                            {/* Unread dot */}
                                            <div className="flex-shrink-0">
                                                {!item.isRead
                                                    ? <span className="w-2 h-2 rounded-full bg-orange-500 block" />
                                                    : <span className="w-2 h-2 rounded-full bg-transparent block" />
                                                }
                                            </div>

                                            {/* Avatar */}
                                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                {initials}
                                            </div>

                                            {/* Customer name + date */}
                                            <div className="min-w-0">
                                                <p className="text-white text-sm font-semibold truncate">{item.user?.name || 'Anonymous'}</p>
                                                <p className="text-slate-500 text-[10px] mt-0.5">{new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                            </div>
                                        </div>

                                        {/* Stars, badge, preview and actions */}
                                        <div className="flex items-center gap-3 sm:gap-4 flex-wrap sm:flex-nowrap flex-1 w-full sm:w-auto pl-8 sm:pl-0 justify-between sm:justify-end">
                                            {/* Stars */}
                                            <div className="flex items-center gap-1.5 flex-shrink-0">
                                                <StarRow rating={item.rating} />
                                                <span className={`text-xs font-semibold ${ratingColor(item.rating)}`}>{ratingLabel(item.rating)}</span>
                                            </div>

                                            {/* Category badge */}
                                            <span className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-lg font-medium border flex-shrink-0 ${catCfg.bg} ${catCfg.text} ${catCfg.border}`}>
                                                {item.category}
                                            </span>

                                            {/* Comment preview */}
                                            <p className="text-slate-400 text-sm truncate flex-1 hidden md:block max-w-xs lg:max-w-md">{item.comment}</p>

                                            {/* Actions */}
                                            <div className="flex items-center gap-1 flex-shrink-0 ml-auto sm:ml-0">
                                                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                                <button
                                                    onClick={e => { e.stopPropagation(); setDeleteTarget(item._id); }}
                                                    className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-400/10 transition-all">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded detail */}
                                    <AnimatePresence>
                                        {isOpen && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                                                className="overflow-hidden">
                                                <div className="px-5 pb-5 pt-1 border-t border-slate-800">
                                                    <div className="flex items-center gap-3 mb-3">
                                                        <StarRow rating={item.rating} size="lg" />
                                                        <span className={`font-bold text-sm ${ratingColor(item.rating)}`}>{item.rating}/5 — {ratingLabel(item.rating)}</span>
                                                        <span className={`text-xs px-2.5 py-1 rounded-lg font-medium border ml-auto ${catCfg.bg} ${catCfg.text} ${catCfg.border}`}>
                                                            {item.category}
                                                        </span>
                                                    </div>
                                                    <div className="bg-slate-800/60 rounded-xl p-4 mb-3">
                                                        <p className="text-slate-200 text-sm leading-relaxed">"{item.comment}"</p>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-slate-500 text-xs">
                                                            {item.user?.email && <span>{item.user.email} · </span>}
                                                            {new Date(item.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}
                                                        </div>
                                                        <div className="flex gap-2">
                                                            {!item.isRead && (
                                                                <button onClick={() => handleExpand(item._id)}
                                                                    className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20 px-3 py-1.5 rounded-lg transition-colors">
                                                                    <CheckCircle className="w-3.5 h-3.5" /> Mark read
                                                                </button>
                                                            )}
                                                            <button onClick={() => setDeleteTarget(item._id)}
                                                                className="flex items-center gap-1.5 text-xs text-red-400 bg-red-400/10 hover:bg-red-400/20 px-3 py-1.5 rounded-lg transition-colors">
                                                                <Trash2 className="w-3.5 h-3.5" /> Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}

            {/* ── Delete modal ── */}
            <AnimatePresence>
                {deleteTarget && (
                    <DeleteModal onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Feedback;
