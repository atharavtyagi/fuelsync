import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Transactions from './pages/Transactions';
import Rewards from './pages/Rewards';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Customers from './pages/Customers';
import Promotions from './pages/Promotions';
import Feedback from './pages/Feedback';
import Configuration from './pages/Configuration';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';

import { SearchProvider } from './context/SearchContext';

function App() {
    return (
        <Router>
            <AuthProvider>
                <SearchProvider>
                    <Routes>
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/reset-password/:resetToken" element={<ResetPassword />} />

                        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                            {/* Redirect /dashboard to appropriate role dashboard based on auth logic in ProtectedRoute/Component if needed, 
                                but since we removed the direct index redirection, we rely on sidebar/explicit nav. 
                                Or we can add a explicit /dashboard route that redirects. */}
                            <Route path="/dashboard" element={<Navigate to="/customer/dashboard" replace />} />

                            {/* Admin Routes */}
                            <Route path="admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
                            <Route path="admin/analytics" element={<ProtectedRoute role="admin"><Analytics /></ProtectedRoute>} />
                            <Route path="admin/customers" element={<ProtectedRoute role="admin"><Customers /></ProtectedRoute>} />
                            <Route path="admin/promotions" element={<ProtectedRoute role="admin"><Promotions /></ProtectedRoute>} />
                            <Route path="admin/feedback" element={<ProtectedRoute role="admin"><Feedback /></ProtectedRoute>} />
                            <Route path="admin/config" element={<ProtectedRoute role="admin"><Configuration /></ProtectedRoute>} />

                            {/* Customer Routes */}
                            <Route path="customer/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />

                            {/* Shared Routes */}
                            <Route path="transactions" element={<Transactions />} />
                            <Route path="rewards" element={<Rewards />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </SearchProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
