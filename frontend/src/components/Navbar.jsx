import { useAuth } from '../context/AuthContext';
import { Menu, LogOut, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import NotificationBell from './NotificationBell';

import { useSearch } from '../context/SearchContext';

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    const { searchQuery, setSearchQuery } = useSearch();

    return (
        <header className="flex justify-between items-center h-20 px-8 bg-white border-b border-gray-100 sticky top-0 z-30">
            <div className="flex items-center flex-1">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="text-gray-500 focus:outline-none lg:hidden mr-4"
                >
                    <Menu className="w-6 h-6" />
                </button>

                {/* Modern Search Bar */}
                <div className="relative hidden md:block w-96 max-w-lg">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for customers, transactions..."
                        className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center gap-6">
                <NotificationBell />
                <div className="h-8 w-px bg-gray-200 mx-2 hidden md:block"></div>

                <div className="flex items-center dropdown relative group">
                    {/* User Profile */}
                    <div className="flex items-center gap-3 cursor-pointer">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-gray-900 leading-tight">{user.name}</p>
                            <p className="text-xs text-gray-500 font-medium capitalize">{user.role}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    </div>

                    {/* Hover Dropdown */}
                    <div className="absolute right-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all transform origin-top-right">
                        <div className="w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2">
                            <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Profile Settings</Link>
                            <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium">Sign Out</button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
