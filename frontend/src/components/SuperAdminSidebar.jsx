import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, Building2, Users, CreditCard,
    BarChart3, Bell, LogOut, Fuel, Shield, Settings,
    AlertTriangle, HelpCircle, Zap, X
} from 'lucide-react';

const navManagement = [
    { icon: LayoutDashboard, label: 'Platform Overview', path: '/super-admin' },
    { icon: Building2,       label: 'All Pumps',         path: '/super-admin/pumps' },
    { icon: Users,           label: 'All Users',          path: '/super-admin/users' },
    { icon: CreditCard,      label: 'Subscriptions',      path: '/super-admin/subscriptions' },
    { icon: BarChart3,       label: 'Analytics',          path: '/super-admin/analytics' },
];

const navSupport = [
    { icon: Bell,          label: 'Notifications',       path: '/super-admin/notifications' },
    { icon: AlertTriangle, label: 'Reported Issues',     path: '/super-admin/issues' },
    { icon: Zap,           label: 'Platform Feedback',   path: '/super-admin/platform-feedback' },
    { icon: Settings,      label: 'Platform Settings',   path: '/super-admin/settings' },
];

const SuperAdminSidebar = ({ isOpen, setIsOpen }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            {/* Backdrop overlay for mobile drawer view */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar container */}
            <aside className={`fixed top-0 left-0 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-40 overflow-hidden transition-transform duration-300 md:translate-x-0 ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
            }`}>

                {/* Logo and close button */}
                <div className="flex-shrink-0 p-5 border-b border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                            <Fuel className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-white font-bold text-lg leading-tight">FuelSync</h1>
                            <p className="text-xs text-orange-400 font-medium">Super Admin</p>
                        </div>
                    </div>

                    {/* Mobile Close Button */}
                    <button onClick={() => setIsOpen(false)} className="md:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg" title="Close menu">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Super Admin Badge */}
                <div className="flex-shrink-0 px-4 pt-4">
                    <div className="px-3 py-2 bg-orange-500/10 border border-orange-500/30 rounded-xl flex items-center gap-2">
                        <Shield className="w-4 h-4 text-orange-400 flex-shrink-0" />
                        <span className="text-orange-400 text-xs font-semibold">SUPER ADMIN PORTAL</span>
                    </div>
                </div>

                {/* Navigation — scrollable if too many items */}
                <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                    <p className="text-slate-600 text-[10px] font-semibold uppercase tracking-widest mb-2 px-1">Management</p>
                    {navManagement.map(({ icon: Icon, label, path }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={path === '/super-admin'}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm ${isActive
                                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`
                            }
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            <span className="font-medium">{label}</span>
                        </NavLink>
                    ))}

                    <p className="text-slate-600 text-[10px] font-semibold uppercase tracking-widest mb-2 mt-5 px-1">Support & Config</p>
                    {navSupport.map(({ icon: Icon, label, path }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm ${isActive
                                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`
                            }
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            <span className="font-medium">{label}</span>
                        </NavLink>
                    ))}
                </nav>

            {/* User info & Logout — always pinned at bottom */}
            <div className="flex-shrink-0 p-4 border-t border-slate-800 bg-slate-900">
                <div className="flex items-center gap-3 mb-3 p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-default">
                    <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">
                            {user?.name?.charAt(0)?.toUpperCase()}
                        </span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
                        <p className="text-slate-400 text-xs truncate">{user?.email}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all duration-200 text-sm"
                >
                    <LogOut className="w-4 h-4" />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    </>
    );
};

export default SuperAdminSidebar;
