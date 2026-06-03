import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getStaff, deleteUser, toggleUserActive, getShifts } from '../api/transactions';
import { registerStaff } from '../api/auth';
import {
    Users, UserCheck, Trash2, ToggleLeft, ToggleRight,
    Loader2, CheckCircle, AlertTriangle, Plus, X,
    Mail, User, Lock, RefreshCw, KeyRound, Clock, Activity, TrendingUp, Award,
    Search, Filter
} from 'lucide-react';

const initials = (name = '') => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

// ── Delete Confirmation Modal ──────────────────────────────────
const DeleteModal = ({ name, onConfirm, onClose }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-white font-bold">Remove Staff Member?</h3>
            </div>
            <p className="text-slate-400 text-sm mb-1">
                This will permanently delete the staff account for <span className="text-white font-semibold">"{name}"</span>.
            </p>
            <p className="text-slate-500 text-xs mb-5">They will lose all access to the system immediately. This action cannot be undone.</p>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-sm font-semibold transition-colors">Delete</button>
            </div>
        </motion.div>
    </motion.div>
);

// ── Add Staff Modal ────────────────────────────────────────────
const AddStaffModal = ({ onClose, onSubmit, themeColor }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !password.trim()) {
            setError('Please fill in all fields');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await onSubmit({ name, email, password });
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add staff member');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
                onClick={e => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4" style={{ color: themeColor }} />
                        <h3 className="text-white font-bold">Add Staff Member</h3>
                    </div>
                    <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    <AnimatePresence>
                        {error && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                <p className="text-red-400 text-xs">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Name */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={e => { setName(e.target.value); setError(''); }}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                                placeholder="Employee Name"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => { setEmail(e.target.value); setError(''); }}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                                placeholder="staff@example.com"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Login Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={e => { setPassword(e.target.value); setError(''); }}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: themeColor }}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                            Create Account
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

// ── Main Page ──────────────────────────────────────────────────
const Staff = () => {
    const { pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState('accounts'); // 'accounts' or 'shifts'
    const [shifts, setShifts] = useState([]);
    const [shiftsLoading, setShiftsLoading] = useState(true);

    // Shifts filters state
    const [shiftSearch, setShiftSearch] = useState('');
    const [shiftFilterOperator, setShiftFilterOperator] = useState('all');
    const [shiftFilterStatus, setShiftFilterStatus] = useState('all');
    const [shiftFilterDate, setShiftFilterDate] = useState('all');

    const uniqueOperators = useMemo(() => {
        const map = new Map();
        shifts.forEach(s => {
            if (s.userId && s.userId._id) {
                map.set(s.userId._id, s.userId.name);
            }
        });
        return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
    }, [shifts]);

    const filteredShifts = useMemo(() => {
        const q = shiftSearch.toLowerCase();
        
        // Date Bounds
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
        const startOfLast7Days = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

        return shifts.filter(s => {
            // Search text: match name or email
            const nameMatch = s.userId?.name?.toLowerCase().includes(q) || false;
            const emailMatch = s.userId?.email?.toLowerCase().includes(q) || false;
            const matchesSearch = !q || nameMatch || emailMatch;

            // Operator match
            const matchesOperator = shiftFilterOperator === 'all' || s.userId?._id === shiftFilterOperator;

            // Status match
            let matchesStatus = true;
            if (shiftFilterStatus === 'active') {
                matchesStatus = s.isActive;
            } else if (shiftFilterStatus === 'closed') {
                matchesStatus = !s.isActive;
            }

            // Date match (based on loginTime)
            let matchesDate = true;
            if (s.loginTime) {
                const shiftDate = new Date(s.loginTime);
                if (shiftFilterDate === 'today') {
                    matchesDate = shiftDate >= startOfToday;
                } else if (shiftFilterDate === 'yesterday') {
                    matchesDate = shiftDate >= startOfYesterday && shiftDate < startOfToday;
                } else if (shiftFilterDate === 'week') {
                    matchesDate = shiftDate >= startOfLast7Days;
                }
            }

            return matchesSearch && matchesOperator && matchesStatus && matchesDate;
        });
    }, [shifts, shiftSearch, shiftFilterOperator, shiftFilterStatus, shiftFilterDate]);

    const shiftStats = useMemo(() => {
        const activeCount = filteredShifts.filter(s => s.isActive).length;
        const totalRevenue = filteredShifts.reduce((sum, s) => sum + (s.revenueGenerated || 0), 0);
        const totalTx = filteredShifts.reduce((sum, s) => sum + (s.transactionsCount || 0), 0);
        return {
            activeCount,
            totalRevenue,
            totalTx
        };
    }, [filteredShifts]);

    const fetchStaff = useCallback(async () => {
        try {
            const { data } = await getStaff();
            setStaffList(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching staff:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchShifts = useCallback(async () => {
        try {
            const { data } = await getShifts();
            setShifts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching shifts:', err);
        } finally {
            setShiftsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStaff();
        fetchShifts();
        const interval = setInterval(() => {
            fetchStaff();
            fetchShifts();
        }, 10000); // 10s background polling
        return () => clearInterval(interval);
    }, [fetchStaff, fetchShifts]);



    const flash = (msg) => {
        setSuccess(msg);
        setTimeout(() => setSuccess(''), 3500);
    };

    // Calculate staff limits
    const planLimits = useMemo(() => {
        const plan = pump?.subscriptionPlan || 'Starter';
        const limits = {
            Starter: 2,
            Standard: 10,
            Enterprise: -1 // Unlimited
        };
        return {
            plan,
            limit: limits[plan] || 2,
            used: staffList.length
        };
    }, [pump, staffList]);

    const handleCreateStaff = async (formData) => {
        try {
            await registerStaff(formData);
            fetchStaff();
            flash(`Staff member "${formData.name}" added successfully!`);
        } catch (err) {
            throw err; // Form modal handles UI display of error
        }
    };

    const handleToggleActive = async (staffMember) => {
        setActionLoading(staffMember._id + '-toggle');
        try {
            await toggleUserActive(staffMember._id);
            setStaffList(prev => prev.map(s => s._id === staffMember._id ? { ...s, isActive: !s.isActive } : s));
            flash(`Account for ${staffMember.name} is now ${staffMember.isActive ? 'deactivated' : 'activated'}`);
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteStaff = async () => {
        if (!deleteTarget) return;
        setActionLoading(deleteTarget._id + '-delete');
        try {
            await deleteUser(deleteTarget._id);
            setStaffList(prev => prev.filter(s => s._id !== deleteTarget._id));
            flash(`Staff member "${deleteTarget.name}" deleted.`);
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(null);
            setDeleteTarget(null);
        }
    };

    const limitReached = planLimits.limit !== -1 && planLimits.used >= planLimits.limit;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Users className="w-6 h-6" style={{ color: themeColor }} /> Staff Management
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage employee accounts and pump operator access</p>
                </div>
                <div className="flex items-center gap-2 self-start">
                    <button onClick={() => { fetchStaff(); fetchShifts(); }}
                        className="flex items-center justify-center w-10 h-10 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors">
                        <RefreshCw className={`w-4 h-4 ${(loading || shiftsLoading) ? 'animate-spin' : ''}`} />
                    </button>
                    {activeTab === 'accounts' && (
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            disabled={limitReached}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 hover:opacity-90 animate-fade-in"
                            style={{ backgroundColor: themeColor }}>
                            <Plus className="w-4 h-4" /> Add Staff
                        </button>
                    )}
                </div>
            </div>

            {/* Flash Banner */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tabs */}
            <div className="flex border-b border-slate-800 gap-6">
                <button
                    onClick={() => setActiveTab('accounts')}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors relative ${activeTab === 'accounts' ? 'text-white' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                    style={activeTab === 'accounts' ? { borderBottomColor: themeColor } : {}}
                >
                    Staff Accounts
                </button>
                <button
                    onClick={() => setActiveTab('shifts')}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors relative ${activeTab === 'shifts' ? 'text-white' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                    style={activeTab === 'shifts' ? { borderBottomColor: themeColor } : {}}
                >
                    Shift Activity Tracking
                </button>
            </div>

            {activeTab === 'accounts' ? (
                <>
                    {/* Plan Usage Indicator Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h3 className="text-white font-semibold text-sm">Staff Slots Usage</h3>
                                <p className="text-slate-400 text-xs mt-0.5">Limits based on your <span className="font-semibold" style={{ color: themeColor }}>{planLimits.plan}</span> plan</p>
                            </div>
                            <span className="text-white font-bold text-sm">
                                {planLimits.used} / {planLimits.limit === -1 ? 'Unlimited' : planLimits.limit}
                            </span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2">
                            <div className="h-2 rounded-full transition-all duration-700"
                                style={{
                                    width: `${planLimits.limit === -1 ? 20 : Math.min(100, (planLimits.used / planLimits.limit) * 100)}%`,
                                    backgroundColor: limitReached ? '#ef4444' : themeColor
                                }}
                            />
                        </div>
                        {limitReached && (
                            <div className="flex items-center gap-2 mt-3 text-red-400 text-xs">
                                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                                <span>You have used all staff slots under the {planLimits.plan} plan. Upgrade your subscription to add more staff.</span>
                            </div>
                        )}
                    </div>

                    {/* Staff Table */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden animate-fade-in">
                        {loading && staffList.length === 0 ? (
                            <div className="flex items-center justify-center h-48">
                                <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                            </div>
                        ) : staffList.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 text-slate-600">
                                <UserCheck className="w-12 h-12 mb-3 text-slate-700" />
                                <p className="text-white font-medium">No staff accounts created</p>
                                <p className="text-sm mt-1">Add staff members to let operators record transactions.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider text-left">
                                            <th className="px-5 py-3.5 whitespace-nowrap">Employee</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Email Address</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Access Role</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Status</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Joined Date</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800 text-slate-300 text-sm">
                                        {staffList.map((staff, idx) => {
                                            const ini = initials(staff.name);
                                            return (
                                                <motion.tr key={staff._id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.03 }}
                                                    className="hover:bg-slate-800/40 transition-colors">
                                                    {/* Avatar + Name */}
                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                                style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                                {ini}
                                                            </div>
                                                            <span className="text-white font-semibold">{staff.name}</span>
                                                        </div>
                                                    </td>
                                                    {/* Email */}
                                                    <td className="px-5 py-4 whitespace-nowrap">{staff.email}</td>
                                                    {/* Role */}
                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-medium capitalize">
                                                            {staff.role}
                                                        </span>
                                                    </td>
                                                    {/* Status Badge */}
                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border font-medium ${staff.isActive !== false ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${staff.isActive !== false ? 'bg-emerald-400' : 'bg-red-400'}`} />
                                                            {staff.isActive !== false ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    {/* Joined */}
                                                    <td className="px-5 py-4 whitespace-nowrap text-slate-400 text-xs">
                                                        {new Date(staff.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </td>
                                                    {/* Actions */}
                                                    <td className="px-5 py-4 whitespace-nowrap text-right" onClick={e => e.stopPropagation()}>
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button onClick={() => handleToggleActive(staff)}
                                                                disabled={actionLoading === staff._id + '-toggle'}
                                                                className={`p-1.5 rounded-lg text-xs transition-all disabled:opacity-40 ${staff.isActive !== false ? 'text-yellow-400 hover:bg-yellow-400/10' : 'text-emerald-400 hover:bg-emerald-400/10'}`}
                                                                title={staff.isActive !== false ? 'Deactivate' : 'Activate'}>
                                                                {actionLoading === staff._id + '-toggle' ? (
                                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                                ) : staff.isActive !== false ? (
                                                                    <ToggleLeft className="w-4 h-4" />
                                                                ) : (
                                                                    <ToggleRight className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                            <button onClick={() => setDeleteTarget(staff)}
                                                                disabled={actionLoading === staff._id + '-delete'}
                                                                className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all disabled:opacity-40"
                                                                title="Delete Account">
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 animate-fade-in">
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: themeColor + '20' }}>
                                <Clock className="w-5 h-5" style={{ color: themeColor }} />
                            </div>
                            <div>
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Active Shifts</p>
                                <p className="text-white font-extrabold text-xl mt-0.5">{shiftStats.activeCount}</p>
                            </div>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Shift Revenue</p>
                                <p className="text-white font-extrabold text-xl mt-0.5">₹{shiftStats.totalRevenue.toLocaleString('en-IN')}</p>
                            </div>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                <Activity className="w-5 h-5 text-purple-400" />
                            </div>
                            <div>
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Shift Transactions</p>
                                <p className="text-white font-extrabold text-xl mt-0.5">{shiftStats.totalTx.toLocaleString('en-IN')}</p>
                            </div>
                        </div>
                    </div>

                    {/* Shift Filters */}
                    <div className="flex flex-col gap-4 bg-slate-900/40 border border-slate-800/60 p-4 rounded-2xl mb-6">
                        <div className="flex flex-wrap gap-4 items-center justify-between">
                            <div className="flex flex-wrap gap-3 items-center flex-1 min-w-0">
                                {/* Search input */}
                                <div className="relative flex-1 max-w-md min-w-[200px]">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input value={shiftSearch} onChange={e => setShiftSearch(e.target.value)}
                                        placeholder="Search operator name or email…"
                                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                                    />
                                    {shiftSearch && <button onClick={() => setShiftSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 items-start sm:items-center border-t border-slate-800/40 pt-3">
                            {/* Operator select */}
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Operator:</span>
                                <select value={shiftFilterOperator} onChange={e => setShiftFilterOperator(e.target.value)}
                                    className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer hover:border-slate-750 w-full sm:w-auto flex-1 sm:flex-initial min-w-[150px] max-w-full sm:max-w-[240px] truncate">
                                    <option value="all">All Operators</option>
                                    {uniqueOperators.map(op => (
                                        <option key={op.id} value={op.id}>{op.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Status select */}
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Status:</span>
                                <select value={shiftFilterStatus} onChange={e => setShiftFilterStatus(e.target.value)}
                                    className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer hover:border-slate-750 w-full sm:w-auto flex-1 sm:flex-initial min-w-[120px] max-w-full sm:max-w-[240px]">
                                    <option value="all">All Shifts</option>
                                    <option value="active">Active Now</option>
                                    <option value="closed">Closed / Logged Out</option>
                                </select>
                            </div>

                            {/* Date select */}
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Date Range:</span>
                                <select value={shiftFilterDate} onChange={e => setShiftFilterDate(e.target.value)}
                                    className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer hover:border-slate-750 w-full sm:w-auto flex-1 sm:flex-initial min-w-[130px] max-w-full sm:max-w-[240px]">
                                    <option value="all">All Dates</option>
                                    <option value="today">Today</option>
                                    <option value="yesterday">Yesterday</option>
                                    <option value="week">Last 7 Days</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Shifts Table */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden animate-fade-in">
                        {shiftsLoading && shifts.length === 0 ? (
                            <div className="flex items-center justify-center h-48">
                                <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                            </div>
                        ) : shifts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 text-slate-600">
                                <Clock className="w-12 h-12 mb-3 text-slate-700" />
                                <p className="text-white font-medium">No shift activity logged yet</p>
                                <p className="text-sm mt-1">Shifts metrics will appear once staff members log in and out.</p>
                            </div>
                        ) : filteredShifts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 text-slate-650 p-6">
                                <Clock className="w-10 h-10 mb-3 text-slate-700" />
                                <p className="text-white font-medium">No shifts match filters</p>
                                <p className="text-slate-400 text-xs mt-1 text-center max-w-sm">No results match your search query or dropdown filter selections. Try adjusting the search query or filters.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider text-left">
                                            <th className="px-5 py-3.5 whitespace-nowrap">Staff Member</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Login Time</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Logout Time</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap text-center">Transactions</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap">Revenue Generated</th>
                                            <th className="px-5 py-3.5 whitespace-nowrap text-center">Rewards Processed</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800 text-slate-300 text-sm">
                                        {filteredShifts.map((shift, idx) => {
                                            const ini = initials(shift.userId?.name);
                                            return (
                                                <motion.tr key={shift._id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.02 }}
                                                    className="hover:bg-slate-800/40 transition-colors">
                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                                style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                                {ini}
                                                            </div>
                                                            <div>
                                                                <p className="text-white font-semibold">{shift.userId?.name || 'Unknown Staff'}</p>
                                                                <p className="text-slate-550 text-xs mt-0.5">{shift.userId?.email || ''}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4 whitespace-nowrap text-slate-300">
                                                        <p className="text-sm font-semibold">{new Date(shift.loginTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                                                        <p className="text-slate-500 text-xs mt-0.5 font-medium">{new Date(shift.loginTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                                                    </td>
                                                    <td className="px-5 py-4 whitespace-nowrap text-slate-300">
                                                        {shift.isActive ? (
                                                            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                                Active Now
                                                            </span>
                                                        ) : (
                                                            <>
                                                                <p className="text-sm font-semibold">{new Date(shift.logoutTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                                                                <p className="text-slate-500 text-xs mt-0.5 font-medium">{new Date(shift.logoutTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                                                            </>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 whitespace-nowrap text-center text-white font-bold">{shift.transactionsCount}</td>
                                                    <td className="px-5 py-4 whitespace-nowrap text-white font-bold">₹{(shift.revenueGenerated || 0).toLocaleString('en-IN')}</td>
                                                    <td className="px-5 py-4 whitespace-nowrap text-center">
                                                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-yellow-500/10 text-yellow-500 font-semibold border border-yellow-500/20">
                                                            <Award className="w-3.5 h-3.5" />
                                                            {shift.rewardsProcessed}
                                                        </span>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}


            {/* Modals */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <AddStaffModal
                        themeColor={themeColor}
                        onClose={() => setIsAddModalOpen(false)}
                        onSubmit={handleCreateStaff}
                    />
                )}
                {deleteTarget && (
                    <DeleteModal
                        name={deleteTarget.name}
                        onConfirm={handleDeleteStaff}
                        onClose={() => setDeleteTarget(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Staff;
