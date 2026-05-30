import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import SuperAdminSidebar from './SuperAdminSidebar';
import { Menu, LogOut } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

const SuperAdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex min-h-screen bg-slate-950">
            <SuperAdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
            {/* md:ml-64 offsets content by the width of the fixed sidebar on desktop */}
            <div className="flex-1 flex flex-col min-w-0 md:ml-64 min-h-screen">
                {/* Admin Navbar/Header */}
                <header className="flex items-center justify-between px-4 sm:px-6 bg-slate-900/60 backdrop-blur-md border-b border-slate-900 text-white sticky top-0 z-30 h-16">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="md:hidden p-1.5 hover:bg-slate-800 rounded-lg">
                            <Menu className="w-5 h-5 text-slate-400 hover:text-white" />
                        </button>
                        <span className="font-bold text-sm hidden md:inline-block text-orange-500">FuelSync Super Admin Portal</span>
                        <span className="font-bold text-sm md:hidden">FuelSync Admin</span>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-4 ml-auto">
                        <NotificationBell />

                        <div className="h-6 w-px bg-slate-800" />

                        {/* User Menu */}
                        <div className="flex items-center gap-3 group relative cursor-pointer">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-semibold text-white leading-tight">{user?.name}</p>
                                <p className="text-xs text-orange-400 capitalize">{user?.role}</p>
                            </div>
                            <div
                                className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0"
                            >
                                {user?.name?.charAt(0)?.toUpperCase()}
                            </div>

                            {/* Dropdown */}
                            <div className="absolute right-0 top-full mt-2 w-48 bg-slate-850 border border-slate-700 rounded-xl shadow-xl py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all origin-top-right z-50">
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
                <main className="flex-1 overflow-auto p-4 sm:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default SuperAdminLayout;
