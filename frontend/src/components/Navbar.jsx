import { useAuth } from '../context/AuthContext';
import { Bell, Search, LogOut, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import { useSearch } from '../context/SearchContext';

const Navbar = ({ onMenuClick }) => {
    const { user, pump, logout, isCustomer } = useAuth();
    const { searchQuery, setSearchQuery } = useSearch();
    const navigate = useNavigate();
    const themeColor = pump?.themeColor || '#15803d';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="flex justify-between items-center h-16 px-4 sm:px-6 bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
            <div className="flex items-center flex-1 min-w-0">
                {/* Mobile Menu Toggle Button */}
                <button onClick={onMenuClick} className="md:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg flex-shrink-0 mr-3 transition-colors">
                    <Menu className="w-5 h-5" />
                </button>

                {/* Search Bar */}
                <div className="relative hidden md:block w-72">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search customers, transactions..."
                        className="block w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                    />
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4 ml-auto">
                <NotificationBell />

                <div className="h-6 w-px bg-slate-800" />

                {/* User Menu */}
                <div className="flex items-center gap-3 group relative cursor-pointer">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-white leading-tight">{user?.name}</p>
                        <p className="text-xs text-slate-400 capitalize">{user?.role} · {pump?.name || 'FuelSync'}</p>
                    </div>
                    <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0"
                        style={{ backgroundColor: themeColor }}
                    >
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </div>

                    {/* Dropdown */}
                    <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all origin-top-right z-50">
                        <Link
                            to={isCustomer ? '/customer/profile' : '/profile'}
                            className="block px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                        >
                            Profile Settings
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 transition-colors flex items-center gap-2"
                        >
                            <LogOut className="w-3.5 h-3.5" /> Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
