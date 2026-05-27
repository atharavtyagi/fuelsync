import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// AdminDashboard is now PumpOwnerDashboard — redirect accordingly
const AdminDashboard = () => {
    const { user } = useAuth();
    if (user?.role === 'superadmin') return <Navigate to="/super-admin" replace />;
    if (user?.role === 'owner' || user?.role === 'staff') return <Navigate to="/dashboard" replace />;
    if (user?.role === 'customer') return <Navigate to="/customer/dashboard" replace />;
    return <Navigate to="/login" replace />;
};

export default AdminDashboard;
