import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
    Bell, Search, Trash2, CheckCheck, Loader2, 
    ChevronLeft, ChevronRight, Eye, Info, Receipt, 
    Zap, User, Tag, Gift, MessageSquare, Users, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    getNotifications, markNotificationRead,
    markAllNotificationsRead, deleteNotification, clearReadNotifications
} from '../api/transactions';

const CATEGORY_CONFIG = {
    transaction: { label: 'Transactions', icon: Receipt,       color: '#10b981', bg: 'bg-emerald-500/15' },
    points:      { label: 'Loyalty Points', icon: Zap,           color: '#f59e0b', bg: 'bg-yellow-500/15'  },
    profile:     { label: 'Profile updates', icon: User,          color: '#6366f1', bg: 'bg-indigo-500/15'  },
    promotion:   { label: 'Promotions', icon: Tag,           color: '#ec4899', bg: 'bg-pink-500/15'    },
    reward:      { label: 'Rewards', icon: Gift,          color: '#8b5cf6', bg: 'bg-purple-500/15'  },
    feedback:    { label: 'Feedback', icon: MessageSquare, color: '#f97316', bg: 'bg-orange-500/15'  },
    customer:    { label: 'Customers', icon: Users,         color: '#14b8a6', bg: 'bg-teal-500/15'    },
    system:      { label: 'System alerts', icon: Info,          color: '#64748b', bg: 'bg-slate-500/15'   },
};

const TYPE_BORDER = {
    success: 'border-l-emerald-500',
    error:   'border-l-red-500',
    warning: 'border-l-yellow-500',
    info:    'border-l-blue-500',
};

const formatLongDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export default function NotificationsHistory() {
    const { user, pump } = useAuth();
    const navigate = useNavigate();
    const themeColor = user?.role === 'superadmin' ? '#f97316' : (pump?.themeColor || '#15803d');

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount]     = useState(0);
    const [loading, setLoading]             = useState(true);

    // Filter states
    const [searchTerm, setSearchTerm]       = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [statusTab, setStatusTab]         = useState('all'); // all | unread | read

    // Pagination states
    const [page, setPage]                   = useState(1);
    const [pagination, setPagination]       = useState({ total: 0, pages: 1, limit: 10 });

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 10,
                search: searchTerm.trim() || undefined,
                category: selectedCategory || undefined,
            };

            if (statusTab === 'unread') params.isRead = 'false';
            if (statusTab === 'read') params.isRead = 'true';

            const { data } = await getNotifications(params);
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
            if (data.pagination) {
                setPagination(data.pagination);
            }
        } catch (e) {
            console.error('Error fetching notifications history:', e);
        } finally {
            setLoading(false);
        }
    }, [page, searchTerm, selectedCategory, statusTab]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    // Reset to page 1 on filter changes
    useEffect(() => {
        setPage(1);
    }, [searchTerm, selectedCategory, statusTab]);

    const handleMarkRead = async (notif) => {
        if (notif.isRead) {
            if (notif.link) navigate(notif.link);
            return;
        }
        try {
            await markNotificationRead(notif._id);
            setNotifications(prev => prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
            setUnreadCount(c => Math.max(0, c - 1));
            if (notif.link) navigate(notif.link);
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteNotification(id);
            setNotifications(prev => prev.filter(n => n._id !== id));
            const item = notifications.find(n => n._id === id);
            if (item && !item.isRead) {
                setUnreadCount(c => Math.max(0, c - 1));
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (e) {
            console.error(e);
        }
    };

    const handleClearRead = async () => {
        try {
            await clearReadNotifications();
            fetchNotifications();
        } catch (e) {
            console.error(e);
        }
    };

    const hasReadNotifications = notifications.some(n => n.isRead);

    return (
        <div className="min-h-screen bg-slate-950 p-4 sm:p-6 lg:p-8">
            {/* Header & Badges */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Bell className="w-6 h-6" style={{ color: themeColor }} />
                        Notification History
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Review, search, and manage all your platform alerts</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllRead}
                            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-sm border border-slate-800 transition-all cursor-pointer"
                        >
                            <CheckCheck className="w-4 h-4" />
                            Mark All Read
                        </button>
                    )}
                    {hasReadNotifications && (
                        <button
                            onClick={handleClearRead}
                            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900/60 hover:bg-slate-800/80 text-red-400 hover:text-red-300 rounded-xl text-sm border border-red-500/10 hover:border-red-500/30 transition-all cursor-pointer"
                        >
                            <Trash2 className="w-4 h-4" />
                            Clear Read
                        </button>
                    )}
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl">
                        <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: themeColor }} />
                        <span className="text-slate-300 text-sm font-semibold">{unreadCount} unread</span>
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search title or message..."
                        className="w-full bg-slate-900 border border-slate-800 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-slate-700 focus:ring-1 focus:ring-slate-700 transition-all"
                    />
                    {searchTerm && (
                        <button 
                            onClick={() => setSearchTerm('')} 
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Category Dropdown */}
                <div>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-slate-700 focus:ring-1 focus:ring-slate-700 transition-all cursor-pointer"
                    >
                        <option value="">All Categories</option>
                        {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                            <option key={key} value={key}>
                                {config.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Tabs */}
                <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-xl">
                    {['all', 'unread', 'read'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setStatusTab(tab)}
                            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                                statusTab === tab
                                    ? 'bg-slate-800 text-white shadow-md'
                                    : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* List */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                    <p className="text-slate-500 text-sm">Loading notification logs...</p>
                </div>
            ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-500 bg-slate-900 border border-slate-800/80 rounded-2xl p-8">
                    <Bell className="w-12 h-12 text-slate-700 mb-4" />
                    <p className="text-white font-semibold text-base">No notifications found</p>
                    <p className="text-sm text-slate-500 mt-1 text-center max-w-sm">
                        Try modifying your filters, search queries, or tab status to review other items.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    <AnimatePresence initial={false}>
                        {notifications.map((notif, idx) => {
                            const cfg = CATEGORY_CONFIG[notif.category] || CATEGORY_CONFIG.system;
                            const IconComp = cfg.icon;

                            return (
                                <motion.div
                                    key={notif._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.15, delay: Math.min(idx * 0.02, 0.2) }}
                                    onClick={() => handleMarkRead(notif)}
                                    className={`p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-start justify-between gap-4 transition-all hover:bg-slate-900/60 border-l-4 group cursor-pointer ${
                                        notif.isRead ? 'opacity-60 hover:opacity-85' : TYPE_BORDER[notif.type] || 'border-l-blue-500'
                                    }`}
                                >
                                    <div className="flex items-start gap-4 min-w-0 flex-1">
                                        {/* Icon */}
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                                            <IconComp className="w-5 h-5" style={{ color: cfg.color }} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-white font-semibold text-sm truncate">
                                                    {notif.title}
                                                </h4>
                                                {!notif.isRead && (
                                                    <span className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse" style={{ backgroundColor: themeColor }} />
                                                )}
                                                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 px-1.5 py-0.5 rounded bg-slate-800 flex-shrink-0 ml-auto md:ml-0">
                                                    {cfg.label}
                                                </span>
                                            </div>
                                            <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                                                {notif.message}
                                            </p>
                                            <p className="text-slate-500 text-[10px] mt-2 flex items-center gap-2">
                                                <span>{formatLongDate(notif.createdAt)}</span>
                                                {notif.link && (
                                                    <span className="font-semibold" style={{ color: themeColor }}>
                                                        · Click to view page
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex items-center gap-2 flex-shrink-0 self-center">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(notif._id);
                                            }}
                                            className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-slate-800/80 text-slate-500 hover:text-red-400 transition-all cursor-pointer"
                                            title="Delete alert"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-800/80 pt-6 mt-6 flex-wrap gap-4">
                            <p className="text-slate-500 text-xs">
                                Showing page {pagination.page} of {pagination.pages} ({pagination.total} total)
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-50 transition-all cursor-pointer disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-1.5">
                                    {[...Array(pagination.pages)].map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setPage(i + 1)}
                                            className={`w-8 h-8 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                                page === i + 1
                                                    ? 'bg-slate-800 border-slate-700 text-white'
                                                    : 'bg-transparent border-transparent text-slate-500 hover:text-white'
                                            }`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                                    disabled={page === pagination.pages}
                                    className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-50 transition-all cursor-pointer disabled:cursor-not-allowed"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
