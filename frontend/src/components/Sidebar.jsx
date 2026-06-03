import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, BarChart3, Receipt, Users, Gift,
    Tag, MessageSquare, Settings, LogOut, Fuel, User,
    CreditCard, Crown, Copy, Zap, UserCheck, X, LifeBuoy, Bell, ClipboardList
} from 'lucide-react';
import { useState } from 'react';
import { getJoinLink } from '../api/pump';

const ownerNavItems = [
    { icon: LayoutDashboard, label: 'Dashboard',     path: '/dashboard' },
    { icon: BarChart3,       label: 'Analytics',     path: '/analytics' },
    { icon: Receipt,         label: 'Transactions',  path: '/transactions' },
    { icon: ClipboardList,   label: 'Reports & Logs', path: '/reports' },
    { icon: Users,           label: 'Customers',     path: '/customers' },
    { icon: UserCheck,       label: 'Manage Staff',  path: '/staff' },
    { icon: Gift,            label: 'Rewards',       path: '/rewards' },
    { icon: Tag,             label: 'Promotions',    path: '/promotions' },
    { icon: MessageSquare,   label: 'Feedback',      path: '/feedback' },
    { icon: Bell,            label: 'Notifications', path: '/notifications' },
];

const ownerBottomItems = [
    { icon: Settings, label: 'Configuration', path: '/config' },
    { icon: User,     label: 'Profile',       path: '/profile' },
    { icon: Crown,    label: 'Subscription',  path: '/subscription', ownerOnly: true },
    { icon: LifeBuoy, label: 'Support Tickets', path: '/support-tickets' },
];

const staffNavItems = [
    { icon: LayoutDashboard, label: 'Dashboard',    path: '/dashboard' },
    { icon: Receipt,         label: 'Transactions', path: '/transactions' },
    { icon: Users,           label: 'Customers',    path: '/customers' },
    { icon: Gift,            label: 'Rewards',      path: '/rewards' },
    { icon: Tag,             label: 'Promotions',   path: '/promotions' },
    { icon: Bell,            label: 'Notifications', path: '/notifications' },
    { icon: LifeBuoy,        label: 'Support Tickets', path: '/support-tickets' },
];

const customerNavItems = [
    { icon: LayoutDashboard, label: 'My Dashboard',    path: '/customer/dashboard' },
    { icon: Receipt,         label: 'My Transactions', path: '/customer/transactions' },
    { icon: Gift,            label: 'My Rewards',      path: '/customer/rewards' },
    { icon: User,            label: 'Profile',         path: '/customer/profile' },
    { icon: Bell,            label: 'Notifications',   path: '/customer/notifications' },
    { icon: LifeBuoy,        label: 'Support Tickets', path: '/customer/support-tickets' },
];

const planBadgeColors = {
    Starter:    'bg-slate-700 text-slate-300',
    Standard:   'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    Enterprise: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
};
const statusDot = {
    active:    'bg-emerald-400',
    trial:     'bg-yellow-400',
    suspended: 'bg-red-400',
    cancelled: 'bg-slate-500',
};

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { user, pump, isOwner, isStaff, isCustomer, logout } = useAuth();
    const navigate = useNavigate();
    const [joinLink, setJoinLink]     = useState('');
    const [copySuccess, setCopySuccess] = useState(false);

    const mainItems   = isOwner ? ownerNavItems   : isStaff ? staffNavItems : customerNavItems;
    const bottomItems = isOwner ? ownerBottomItems : [];
    const themeColor  = pump?.themeColor || '#15803d';

    const handleLogout = () => { logout(); navigate('/login'); };

    const handleCopyLink = async () => {
        try {
            let link = joinLink;
            if (!link) {
                const { data } = await getJoinLink();
                link = data.joinLink;
                setJoinLink(link);
            }
            await navigator.clipboard.writeText(link);
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        } catch (err) { console.error('Failed to copy:', err); }
    };

    const NavItem = ({ icon: Icon, label, path }) => (
        <NavLink
            to={path}
            end={path.endsWith('dashboard')}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm group ${
                    isActive ? 'text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`
            }
            style={({ isActive }) =>
                isActive ? { backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}35` } : {}
            }
        >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="font-medium">{label}</span>
        </NavLink>
    );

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

                {/* ── Pump brand header ── */}
                <div className="flex-shrink-0 p-5 border-b border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg flex-shrink-0"
                                style={{ backgroundColor: themeColor }}>
                                {pump?.logo
                                    ? <img src={pump.logo} alt={pump.name} className="w-full h-full object-cover rounded-xl" />
                                    : <Fuel className="w-5 h-5" />
                                }
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="text-white font-bold text-sm leading-tight truncate">
                                    {pump?.name || 'FuelSync'}
                                </h2>
                                {/* Only show subscription badge for owners/staff, not customers */}
                                {!isCustomer && (
                                    <div className="flex items-center gap-1.5 mt-1">
                                        {pump?.subscriptionStatus && (
                                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot[pump.subscriptionStatus] || 'bg-slate-500'}`} />
                                        )}
                                        <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${planBadgeColors[pump?.subscriptionPlan] || 'bg-slate-700 text-slate-300'}`}>
                                            {pump?.subscriptionPlan || 'Free'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mobile Close Button */}
                        <button onClick={() => setIsOpen(false)} className="md:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg flex-shrink-0" title="Close menu">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="mt-3 px-2 py-1 bg-slate-800 rounded-lg">
                        <p className="text-xs text-slate-400">
                            Logged in as <span className="font-semibold capitalize" style={{ color: themeColor }}>{user?.role}</span>
                        </p>
                    </div>
                </div>

            {/* ── Main navigation — scrollable ── */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                <p className="text-slate-600 text-[10px] font-semibold uppercase tracking-widest mb-2 px-1">Main Menu</p>
                {mainItems.map(item => <NavItem key={item.path} {...item} />)}

                {/* Owner-only bottom nav items in nav area */}
                {bottomItems.length > 0 && (
                    <>
                        <p className="text-slate-600 text-[10px] font-semibold uppercase tracking-widest mt-4 mb-2 px-1">Account</p>
                        {bottomItems.map(item => <NavItem key={item.path} {...item} />)}
                    </>
                )}

                {/* Staff: show profile link too */}
                {isStaff && (
                    <>
                        <p className="text-slate-600 text-[10px] font-semibold uppercase tracking-widest mt-4 mb-2 px-1">Account</p>
                        <NavItem icon={User} label="Profile" path="/profile" />
                    </>
                )}
            </nav>

            {/* ── Customer join link (owner only) — pinned above footer ── */}
            {isOwner && pump?.slug && (
                <div className="flex-shrink-0 px-3 pb-2">
                    <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3">
                        <div className="flex items-center gap-1.5 mb-2">
                            <Zap className="w-3 h-3" style={{ color: themeColor }} />
                            <p className="text-xs text-slate-400 font-medium">Customer Join Link</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <code className="text-xs truncate flex-1" style={{ color: themeColor }}>/join/{pump.slug}</code>
                            <button onClick={handleCopyLink}
                                className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors flex-shrink-0"
                                title="Copy join link">
                                {copySuccess
                                    ? <span className="text-emerald-400 text-xs font-bold">✓</span>
                                    : <Copy className="w-3.5 h-3.5 text-slate-400" />
                                }
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── User info & logout — always pinned at bottom ── */}
            <div className="flex-shrink-0 p-3 border-t border-slate-800 bg-slate-900">
                <div className="flex items-center gap-3 mb-2 p-2 rounded-xl hover:bg-slate-800 transition-colors">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ backgroundColor: themeColor }}>
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
                        <p className="text-slate-500 text-xs truncate">{user?.email}</p>
                    </div>
                </div>
                <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all duration-200">
                    <LogOut className="w-4 h-4" />
                    <span className="text-xs font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    </>
    );
};

export default Sidebar;
