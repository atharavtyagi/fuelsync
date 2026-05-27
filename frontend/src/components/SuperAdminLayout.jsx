import { Outlet } from 'react-router-dom';
import SuperAdminSidebar from './SuperAdminSidebar';

const SuperAdminLayout = () => {
    return (
        <div className="flex min-h-screen bg-slate-950">
            <SuperAdminSidebar />
            {/* ml-64 offsets content by the width of the fixed sidebar */}
            <main className="flex-1 ml-64 min-h-screen overflow-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default SuperAdminLayout;
