import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-slate-950">
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
            {/* md:ml-64 offsets content by fixed sidebar width on desktop */}
            <div className="flex-1 flex flex-col min-w-0 md:ml-64">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <main className="flex-1 overflow-auto p-4 sm:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
