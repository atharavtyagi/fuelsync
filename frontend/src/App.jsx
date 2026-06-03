import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';

// Public pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerRegister from './pages/CustomerRegister';
import ResetPassword from './pages/ResetPassword';

// Layouts & shared components
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import SuperAdminLayout from './components/SuperAdminLayout';

// Owner/Staff pages
import PumpOwnerDashboard from './pages/PumpOwnerDashboard';
import Transactions from './pages/Transactions';
import Rewards from './pages/Rewards';
import Customers from './pages/Customers';
import Analytics from './pages/Analytics';
import Promotions from './pages/Promotions';
import Feedback from './pages/Feedback';
import Configuration from './pages/Configuration';
import Profile from './pages/Profile';
import SubscriptionPage from './pages/SubscriptionPage';
import Staff from './pages/Staff';
import Reports from './pages/Reports';

// Customer pages
import CustomerDashboard from './pages/CustomerDashboard';
import SupportTickets from './pages/SupportTickets';

// Super Admin pages
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SAAllPumps from './pages/SAAllPumps';
import SAAllUsers from './pages/SAAllUsers';
import SASubscriptions from './pages/SASubscriptions';
import SAAnalytics from './pages/SAAnalytics';
import NotificationsHistory from './pages/NotificationsHistory';
import SAIssues from './pages/SAIssues';
import SASettings from './pages/SASettings';
import SAPlatformFeedback from './pages/SAPlatformFeedback';

// Smart redirect based on role
const RoleBasedRedirect = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (user.role === 'superadmin') return <Navigate to="/super-admin" replace />;
    if (user.role === 'owner' || user.role === 'staff') return <Navigate to="/dashboard" replace />;
    if (user.role === 'customer') return <Navigate to="/customer/dashboard" replace />;
    return <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <SearchProvider>
                    <Routes>
                        {/* ─── PUBLIC ROUTES ─────────────────────────────────── */}
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/join/:slug" element={<CustomerRegister />} />
                        <Route path="/reset-password/:resetToken" element={<ResetPassword />} />

                        {/* ─── SMART REDIRECT ─────────────────────────────────── */}
                        <Route path="/dashboard-redirect" element={
                            <ProtectedRoute><RoleBasedRedirect /></ProtectedRoute>
                        } />

                        {/* ─── SUPER ADMIN ROUTES ─────────────────────────────── */}
                        <Route element={
                            <ProtectedRoute roles={['superadmin']}>
                                <SuperAdminLayout />
                            </ProtectedRoute>
                        }>
                            <Route path="/super-admin" element={<SuperAdminDashboard />} />
                            <Route path="/super-admin/pumps" element={<SAAllPumps />} />
                            <Route path="/super-admin/users" element={<SAAllUsers />} />
                            <Route path="/super-admin/subscriptions" element={<SASubscriptions />} />
                            <Route path="/super-admin/analytics" element={<SAAnalytics />} />
                            <Route path="/super-admin/notifications" element={<NotificationsHistory />} />
                            <Route path="/super-admin/issues" element={<SAIssues />} />
                            <Route path="/super-admin/platform-feedback" element={<SAPlatformFeedback />} />
                            <Route path="/super-admin/settings" element={<SASettings />} />
                        </Route>

                        {/* ─── OWNER / STAFF ROUTES ───────────────────────────── */}
                        <Route element={
                            <ProtectedRoute roles={['owner', 'staff']}>
                                <Layout />
                            </ProtectedRoute>
                        }>
                            <Route path="/dashboard" element={<PumpOwnerDashboard />} />
                            <Route path="/analytics" element={<Analytics />} />
                            <Route path="/transactions" element={<Transactions />} />
                            <Route path="/customers" element={<Customers />} />
                            <Route path="/rewards" element={<Rewards />} />
                            <Route path="/promotions" element={<Promotions />} />
                            <Route path="/feedback" element={<Feedback />} />
                            <Route path="/config" element={<Configuration />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/subscription" element={<SubscriptionPage />} />
                            <Route path="/support-tickets" element={<SupportTickets />} />
                            <Route path="/notifications" element={<NotificationsHistory />} />
                            <Route path="/staff" element={
                                <ProtectedRoute roles={['owner']}>
                                    <Staff />
                                </ProtectedRoute>
                            } />
                            <Route path="/reports" element={
                                <ProtectedRoute roles={['owner']}>
                                    <Reports />
                                </ProtectedRoute>
                            } />
                        </Route>

                        {/* ─── CUSTOMER ROUTES ────────────────────────────────── */}
                        <Route element={
                            <ProtectedRoute roles={['customer']}>
                                <Layout />
                            </ProtectedRoute>
                        }>
                            <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                            <Route path="/customer/transactions" element={<Transactions />} />
                            <Route path="/customer/rewards" element={<Rewards />} />
                            <Route path="/customer/profile" element={<Profile />} />
                            <Route path="/customer/support-tickets" element={<SupportTickets />} />
                            <Route path="/customer/notifications" element={<NotificationsHistory />} />
                        </Route>

                        {/* ─── CATCH ALL ──────────────────────────────────────── */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </SearchProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
