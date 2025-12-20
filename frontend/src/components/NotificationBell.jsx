import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../config';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const NotificationBell = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            const configHeaders = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            const { data } = await axios.get(`${config.API_URL}/notifications`, configHeaders);
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [user]);

    const markAsRead = async (id) => {
        try {
            const configHeaders = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            await axios.put(`${config.API_URL}/notifications/${id}/read`, {}, configHeaders);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-full hover:bg-white/20 transition-colors"
            >
                <Bell size={24} color="white" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center font-bold">
                        {unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-80 glass z-50 overflow-hidden"
                    >
                        <div className="p-3 border-b border-white/20">
                            <h3 className="font-bold">Notifications</h3>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-4 text-center text-white/60">No notifications</div>
                            ) : (
                                notifications.map(notif => (
                                    <div
                                        key={notif._id}
                                        onClick={() => !notif.isRead && markAsRead(notif._id)}
                                        className={`p-3 border-b border-white/10 hover:bg-white/10 cursor-pointer transition-colors ${!notif.isRead ? 'bg-white/5' : ''}`}
                                    >
                                        <p className="text-sm">{notif.message}</p>
                                        <span className="text-xs text-white/50">{new Date(notif.createdAt).toLocaleTimeString()}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationBell;
