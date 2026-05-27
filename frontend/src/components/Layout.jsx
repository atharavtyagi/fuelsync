import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
    return (
        <div className="flex min-h-screen bg-slate-950">
            <Sidebar />
            {/* ml-64 offsets content by fixed sidebar width */}
            <div className="flex-1 flex flex-col min-w-0 ml-64">
                <Navbar />
                <main className="flex-1 overflow-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
