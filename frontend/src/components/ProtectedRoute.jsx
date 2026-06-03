import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Clock, Lock, LogOut, Mail, Phone } from 'lucide-react';

/**
 * ProtectedRoute - guards routes by authentication and optional role
 * 
 * Usage:
 *   <ProtectedRoute /> - any authenticated user
 *   <ProtectedRoute roles={['owner', 'staff']} /> - specific roles only
 */
const ProtectedRoute = ({ children, roles }) => {
    const { user, pump, loading, logout } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-400 text-sm">Loading FuelSync...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // ─── SUBSCRIPTION LOCK ENFORCEMENTS ─────────────────────────────────────
    if (user.role !== 'superadmin' && pump) {
        const isPending = pump.subscriptionStatus === 'pending';
        const isSuspended = pump.subscriptionStatus === 'suspended';
        const isCancelled = pump.subscriptionStatus === 'cancelled';
        const isExpired = pump.subscriptionStatus === 'trial' && pump.trialEndDate && new Date() > new Date(pump.trialEndDate);

        if (isPending || isSuspended || isCancelled || isExpired) {
            const themeColor = pump.themeColor || '#15803d';
            const isOwner = user.role === 'owner';

            let title = '';
            let message = '';
            let Icon = Lock;
            let iconColor = '#ef4444'; // red
            let iconBg = 'bg-red-500/10';

            if (isPending) {
                title = isOwner ? 'Approval Pending' : 'Service Temporarily Offline';
                message = isOwner 
                    ? 'Your petrol pump registration is pending approval from the administrator. Please wait while we verify your details.'
                    : 'This petrol pump is temporarily offline. Please contact the pump owner.';
                Icon = Clock;
                iconColor = '#6366f1'; // indigo
                iconBg = 'bg-indigo-500/10';
            } else if (isExpired) {
                title = isOwner ? 'Free Trial Ended' : 'Service Temporarily Offline';
                message = isOwner
                    ? 'Your 7-day free trial has ended. Please contact the administrator to activate your subscription and proceed with payment.'
                    : 'This petrol pump is temporarily offline. Please contact the pump owner.';
                Icon = ShieldAlert;
                iconColor = '#f97316'; // orange
                iconBg = 'bg-orange-500/10';
            } else if (isSuspended) {
                title = isOwner ? 'Account Suspended' : 'Service Temporarily Offline';
                message = isOwner
                    ? 'Your pump account has been suspended due to policy or payment issues. Please contact support to resolve this.'
                    : 'This petrol pump is temporarily offline. Please contact the pump owner.';
                Icon = Lock;
                iconColor = '#ef4444'; // red
                iconBg = 'bg-red-500/10';
            } else if (isCancelled) {
                title = isOwner ? 'Subscription Cancelled' : 'Service Temporarily Offline';
                message = isOwner
                    ? 'Your subscription has been cancelled. Please renew your plan to reactivate the pump dashboard.'
                    : 'This petrol pump is temporarily offline. Please contact the pump owner.';
                Icon = Lock;
                iconColor = '#ef4444'; // red
                iconBg = 'bg-red-500/10';
            }

            return (
                <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
                    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
                        {/* Glow Accent */}
                        <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[100px] opacity-20" style={{ backgroundColor: themeColor }} />
                        <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full blur-[100px] opacity-20" style={{ backgroundColor: themeColor }} />

                        {/* Lock Icon */}
                        <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center border border-slate-800/80 mb-6 ${iconBg}`}>
                            <Icon className="w-8 h-8" style={{ color: iconColor }} />
                        </div>

                        {/* Pump Info */}
                        <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-1">{pump.name}</p>
                        <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
                        
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">
                            {message}
                        </p>

                        {!isOwner && pump.ownerName && (
                            <div className="mb-8 p-4 bg-slate-800/40 border border-slate-800/60 rounded-2xl text-left">
                                <p className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider mb-1">Pump Owner Contact</p>
                                <p className="text-white text-sm font-semibold">{pump.ownerName}</p>
                            </div>
                        )}

                        {/* Action buttons */}
                        <div className="space-y-3">
                            {isOwner && (
                                <a href="mailto:fuelsync1@gmail.com?subject=Subscription Activation Request" 
                                    className="flex items-center justify-center gap-2 w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-orange-500/20">
                                    <Mail className="w-4 h-4" />
                                    Contact Admin
                                </a>
                            )}

                            {!isOwner && pump.ownerEmail && (
                                <a href={`mailto:${pump.ownerEmail}?subject=FuelSync Account Lockout`} 
                                    className="flex items-center justify-center gap-2 w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-orange-500/20">
                                    <Mail className="w-4 h-4" />
                                    Email Owner
                                </a>
                            )}

                            {!isOwner && pump.ownerPhone && (
                                <a href={`tel:${pump.ownerPhone}`} 
                                    className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-emerald-600/20">
                                    <Phone className="w-4 h-4" />
                                    Call Owner
                                </a>
                            )}
                            
                            <button onClick={logout}
                                className="flex items-center justify-center gap-2 w-full py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 font-medium rounded-xl border border-slate-700 transition-all">
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>

                        <p className="text-slate-600 text-[10px] mt-6">
                            FuelSync SaaS Platform · Secure Enterprise Control
                        </p>
                    </div>
                </div>
            );
        }
    }

    if (roles && !roles.includes(user.role)) {
        // Redirect to appropriate dashboard based on role
        if (user.role === 'superadmin') return <Navigate to="/super-admin" replace />;
        if (user.role === 'owner' || user.role === 'staff') return <Navigate to="/dashboard" replace />;
        if (user.role === 'customer') return <Navigate to="/customer/dashboard" replace />;
        return <Navigate to="/" replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;
