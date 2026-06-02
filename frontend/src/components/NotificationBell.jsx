import { useState, useEffect, useCallback, useRef } from 'react';
import { Bell, X, CheckCheck, Trash2, Receipt, Gift, User, Tag, MessageSquare, Users, Zap, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    getNotifications, markNotificationRead,
    markAllNotificationsRead, deleteNotification, clearReadNotifications
} from '../api/transactions';

// Category → icon + colour mapping
const CATEGORY_CONFIG = {
    transaction: { icon: Receipt,       color: '#10b981', bg: 'bg-emerald-500/15' },
    points:      { icon: Zap,           color: '#f59e0b', bg: 'bg-yellow-500/15'  },
    profile:     { icon: User,          color: '#6366f1', bg: 'bg-indigo-500/15'  },
    promotion:   { icon: Tag,           color: '#ec4899', bg: 'bg-pink-500/15'    },
    reward:      { icon: Gift,          color: '#8b5cf6', bg: 'bg-purple-500/15'  },
    feedback:    { icon: MessageSquare, color: '#f97316', bg: 'bg-orange-500/15'  },
    customer:    { icon: Users,         color: '#14b8a6', bg: 'bg-teal-500/15'    },
    system:      { icon: Info,          color: '#64748b', bg: 'bg-slate-500/15'   },
};

const TYPE_BORDER = {
    success: 'border-l-emerald-500',
    error:   'border-l-red-500',
    warning: 'border-l-yellow-500',
    info:    'border-l-blue-500',
};

const timeAgo = (date) => {
    const secs = Math.floor((Date.now() - new Date(date)) / 1000);
    if (secs < 60)   return 'just now';
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const NotificationBell = () => {
    const { user, pump } = useAuth();
    const navigate = useNavigate();
    const themeColor = user?.role === 'superadmin' ? '#f97316' : (pump?.themeColor || '#15803d');

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount]     = useState(0);
    const [isOpen, setIsOpen]               = useState(false);
    const [loading, setLoading]             = useState(false);
    const panelRef = useRef(null);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;
        try {
            const { data } = await getNotifications();
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount ?? 0);
        } catch { /* silent */ }
    }, [user]);

    const fetchRef = useRef(fetchNotifications);
    useEffect(() => {
        fetchRef.current = fetchNotifications;
    }, [fetchNotifications]);

    // Initial load + 5-second real-time polling
    useEffect(() => {
        fetchRef.current();
        const interval = setInterval(() => {
            fetchRef.current();
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setIsOpen(false);
        };
        if (isOpen) document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [isOpen]);

    const handleOpen = async () => {
        setIsOpen(o => !o);
        if (!isOpen) {
            setLoading(true);
            await fetchNotifications();
            setLoading(false);
        }
    };

    const handleMarkRead = async (notif) => {
        if (notif.isRead) {
            // Still navigate if it has a link
            if (notif.link) { setIsOpen(false); navigate(notif.link); }
            return;
        }
        try {
            await markNotificationRead(notif._id);
            setNotifications(prev => prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
            if (notif.link) { setIsOpen(false); navigate(notif.link); }
        } catch { /* silent */ }
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        try {
            await deleteNotification(id);
            const deleted = notifications.find(n => n._id === id);
            setNotifications(prev => prev.filter(n => n._id !== id));
            if (deleted && !deleted.isRead) setUnreadCount(prev => Math.max(0, prev - 1));
        } catch { /* silent */ }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch { /* silent */ }
    };

    const handleClearRead = async () => {
        try {
            await clearReadNotifications();
            setNotifications(prev => prev.filter(n => !n.isRead));
        } catch { /* silent */ }
    };

    const readCount = notifications.filter(n => n.isRead).length;

    if (!user) return null;

    return (
        <div className="relative" ref={panelRef}>
            {/* Bell button */}
            <button
                onClick={handleOpen}
                className="relative p-2 rounded-xl hover:bg-slate-800 transition-colors"
                aria-label="Notifications"
            >
                <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'text-white' : 'text-slate-400'}`} />
                {unreadCount > 0 && (
                    <motion.span
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full text-[10px] flex items-center justify-center font-bold text-white"
                        style={{ backgroundColor: themeColor }}
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="fixed lg:absolute left-4 right-4 sm:left-auto sm:right-6 lg:right-0 top-[72px] lg:top-full lg:mt-2 w-auto sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
                        style={{ maxHeight: '85vh' }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 flex-shrink-0">
                            <div className="flex items-center gap-2">
                                <Bell className="w-4 h-4" style={{ color: themeColor }} />
                                <h3 className="font-semibold text-white text-sm">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: themeColor }}>
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {unreadCount > 0 && (
                                    <button onClick={handleMarkAllRead}
                                        className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
                                        style={{ color: themeColor }}
                                        title="Mark all as read">
                                        <CheckCheck className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">All read</span>
                                    </button>
                                )}
                                {readCount > 0 && (
                                    <button onClick={handleClearRead}
                                        className="flex items-center gap-1 text-xs font-medium text-slate-500 px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
                                        title="Clear read notifications">
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">Clear</span>
                                    </button>
                                )}
                                <button onClick={() => setIsOpen(false)}
                                    className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* List */}
                        <div className="overflow-y-auto flex-1 py-1">
                            {loading && notifications.length === 0 ? (
                                <div className="flex items-center justify-center h-24">
                                    <div className="w-5 h-5 border-2 border-slate-700 border-t-orange-500 rounded-full animate-spin" />
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 text-slate-600">
                                    <Bell className="w-10 h-10 mb-3 text-slate-800" />
                                    <p className="text-sm font-medium text-slate-500">All caught up!</p>
                                    <p className="text-xs mt-1">No notifications yet</p>
                                </div>
                            ) : (
                                <AnimatePresence initial={false}>
                                    {notifications.map((notif, idx) => {
                                        const cfg = CATEGORY_CONFIG[notif.category] || CATEGORY_CONFIG.system;
                                        const IconComp = cfg.icon;
                                        return (
                                            <motion.div
                                                key={notif._id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 10, height: 0 }}
                                                transition={{ delay: idx * 0.02 }}
                                                onClick={() => handleMarkRead(notif)}
                                                className={`mx-2 my-1 p-3 rounded-xl cursor-pointer group transition-all border-l-2 ${
                                                    notif.isRead
                                                        ? 'bg-slate-800/30 border-l-transparent opacity-60 hover:opacity-80'
                                                        : `bg-slate-800/60 hover:bg-slate-800 ${TYPE_BORDER[notif.type] || 'border-l-blue-500'}`
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    {/* Category icon */}
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                                                        <IconComp className="w-4 h-4" style={{ color: cfg.color }} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className={`text-xs font-semibold leading-tight ${notif.isRead ? 'text-slate-400' : 'text-white'}`}>
                                                                {notif.title}
                                                            </p>
                                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                                {!notif.isRead && (
                                                                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: themeColor }} />
                                                                )}
                                                                <button
                                                                    onClick={(e) => handleDelete(e, notif._id)}
                                                                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-600 hover:text-red-400 transition-all"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <p className="text-slate-400 text-xs mt-0.5 leading-relaxed line-clamp-2">
                                                            {notif.message}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1.5">
                                                            <span className="text-slate-600 text-[10px]">{timeAgo(notif.createdAt)}</span>
                                                            {notif.link && (
                                                                <span className="text-[10px] font-medium" style={{ color: themeColor }}>
                                                                    Tap to view →
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-900/80 flex-shrink-0 flex items-center justify-between text-[10px]">
                            <p className="text-slate-600">
                                {notifications.length > 0 ? `${notifications.length} loaded · Refreshes every 5s` : 'Refreshes every 5s'}
                            </p>
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    if (user.role === 'superadmin') navigate('/super-admin/notifications');
                                    else if (user.role === 'customer') navigate('/customer/notifications');
                                    else navigate('/notifications');
                                }}
                                className="font-semibold transition-colors hover:underline cursor-pointer"
                                style={{ color: themeColor }}
                            >
                                View All History →
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationBell;
