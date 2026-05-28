import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import SuperAdminSidebar from './SuperAdminSidebar';
import { Menu } from 'lucide-react';

const SuperAdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-slate-950">
            <SuperAdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
            {/* md:ml-64 offsets content by the width of the fixed sidebar on desktop */}
            <div className="flex-1 flex flex-col min-w-0 md:ml-64 min-h-screen">
                {/* Mobile Admin Header */}
                <header className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="p-1.5 hover:bg-slate-800 rounded-lg">
                            <Menu className="w-5 h-5 text-slate-400 hover:text-white" />
                        </button>
                        <span className="font-bold text-sm">FuelSync Admin</span>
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
