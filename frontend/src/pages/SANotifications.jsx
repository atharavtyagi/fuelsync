import { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, Info, Clock, Loader2, X, Eye } from 'lucide-react';
import { getNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification } from '../api/transactions';
import { motion, AnimatePresence } from 'framer-motion';

const iconMap = {
    info: Info,
    success: CheckCircle,
    warning: AlertTriangle,
    error: AlertTriangle
};

const colorMap = {
    info: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    success: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    warning: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    error: 'text-red-400 bg-red-500/10 border-red-500/20'
};

const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function SANotifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const { data } = await getNotifications();
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (e) {
            console.error('Error fetching admin notifications:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkRead = async (id) => {
        try {
            await markNotificationRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(c => Math.max(0, c - 1));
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

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Notifications</h1>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">Platform-wide alerts and updates</p>
                </div>
                <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead}
                            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-sm border border-slate-800 transition-colors">
                            <Eye className="w-4 h-4" /> Mark All Read
                        </button>
                    )}
                    <div className="flex items-center gap-2 px-3 py-2 bg-orange-500/10 border border-orange-500/30 rounded-xl">
                        <Bell className="w-4 h-4 text-orange-400" />
                        <span className="text-orange-400 text-sm font-semibold">{unreadCount} new</span>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-48">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                </div>
            ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <Bell className="w-12 h-12 text-slate-700 mb-3" />
                    <p className="text-white font-medium">All caught up!</p>
                    <p className="text-sm mt-1 text-slate-500">No new platform notifications</p>
                </div>
            ) : (
                <div className="space-y-3 max-w-3xl">
                    <AnimatePresence initial={false}>
                        {notifications.map(n => {
                            const Icon = iconMap[n.type] || Info;
                            const cls = colorMap[n.type] || colorMap.info;
                            const readStyle = n.isRead ? 'opacity-55' : '';
                            return (
                                <motion.div key={n._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                                    className={`p-4 rounded-2xl border ${cls} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:bg-slate-900/10 ${readStyle}`}>
                                    <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0 w-full">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${cls}`}>
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-white font-semibold text-sm flex items-center gap-2">
                                                {n.title}
                                                {!n.isRead && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block animate-pulse" />}
                                            </p>
                                            <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{n.message}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 w-full sm:w-auto mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/40">
                                        <div className="flex items-center gap-1 text-slate-600 text-xs">
                                            <Clock className="w-3 h-3" />{formatTimeAgo(n.createdAt)}
                                        </div>
                                        <div className="flex gap-1">
                                            {!n.isRead && (
                                                <button onClick={() => handleMarkRead(n._id)} title="Mark as read"
                                                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-white transition-colors">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button onClick={() => handleDelete(n._id)} title="Delete notification"
                                                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-red-400 transition-colors">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
