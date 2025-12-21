import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, CreditCard, Gift, Megaphone, MessageSquare, Settings, LogOut, Fuel } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const role = user?.role;

    const adminLinks = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Customers', path: '/admin/customers', icon: Users },
        { name: 'Transactions', path: '/transactions', icon: CreditCard },
        { name: 'Rewards Program', path: '/rewards', icon: Gift },
        { name: 'Promotions', path: '/admin/promotions', icon: Megaphone },
        { name: 'Feedback', path: '/admin/feedback', icon: MessageSquare },
        { name: 'Configuration', path: '/admin/config', icon: Settings },
    ];

    const customerLinks = [
        { name: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
        { name: 'Transactions', path: '/transactions', icon: CreditCard },
        { name: 'Rewards Store', path: '/rewards', icon: Gift },
        { name: 'Profile', path: '/profile', icon: Users },
    ];

    const links = role === 'admin' ? adminLinks : customerLinks;

    return (
        <div
            className={clsx(
                "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}
        >
            <div className="flex items-center h-20 px-8 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg">
                        <Fuel className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold text-gray-900">FuelSync</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto py-6">
                <div className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Main Menu
                </div>
                <nav className="space-y-1 mb-8">
                    {links.slice(0, 4).map((link) => {
                        const Icon = link.icon;
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setSidebarOpen(false)}
                                className={clsx(
                                    "flex items-center px-6 py-3 text-sm font-medium transition-colors relative",
                                    isActive
                                        ? "text-blue-600 bg-blue-50"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                                )}
                            >
                                {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r-md"></div>}
                                <Icon className={clsx("w-5 h-5 mr-3", isActive ? "text-blue-600" : "text-gray-400")} />
                                {link.name}
                                {link.name === 'Rewards Program' && <span className="ml-auto bg-blue-100 text-blue-600 py-0.5 px-2 rounded text-xs font-bold">NEW</span>}
                            </Link>
                        );
                    })}
                </nav>

                {role === 'admin' && (
                    <>
                        <div className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            Management
                        </div>
                        <nav className="space-y-1 mb-8">
                            {links.slice(4).map((link) => {
                                const Icon = link.icon;
                                const isActive = location.pathname === link.path;
                                return (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        onClick={() => setSidebarOpen(false)}
                                        className={clsx(
                                            "flex items-center px-6 py-3 text-sm font-medium transition-colors relative",
                                            isActive
                                                ? "text-blue-600 bg-blue-50"
                                                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                                        )}
                                    >
                                        <Icon className={clsx("w-5 h-5 mr-3", isActive ? "text-blue-600" : "text-gray-400")} />
                                        {link.name}
                                    </Link>
                                );
                            })}
                        </nav>
                    </>
                )}
            </div>

            <div className="p-4 border-t border-gray-100">
                <button
                    onClick={logout}
                    className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
