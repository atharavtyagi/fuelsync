import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute - guards routes by authentication and optional role
 * 
 * Usage:
 *   <ProtectedRoute /> - any authenticated user
 *   <ProtectedRoute roles={['owner', 'staff']} /> - specific roles only
 */
const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-400 text-sm">Loading FuelSync...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        // Redirect to appropriate dashboard based on role
        if (user.role === 'superadmin') return <Navigate to="/super-admin" replace />;
        if (user.role === 'owner' || user.role === 'staff') return <Navigate to="/dashboard" replace />;
        if (user.role === 'customer') return <Navigate to="/customer/dashboard" replace />;
        return <Navigate to="/" replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;
