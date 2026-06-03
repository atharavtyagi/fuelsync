import api from './index';

export const getAnalytics = () => api.get('/transactions/analytics');
export const getAllTransactions = (params) => api.get('/transactions', { params });
export const getUserTransactions = (userId) => api.get(`/transactions/user/${userId}`);
export const addTransaction = (data) => api.post('/transactions', data);
export const updateTransaction = (id, data) => api.put(`/transactions/${id}`, data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`);

export const getRedemptions = () => api.get('/rewards');
export const requestRedemption = (data) => api.post('/rewards/redeem', data);
export const updateRedemptionStatus = (id, status) => api.put(`/rewards/${id}`, { status });
export const getUserRedemptions = (userId) => api.get(`/rewards/user/${userId}`);
export const getAvailableRedemptions = (userId) => api.get(`/rewards/available/${userId}`);

export const getPromotions = () => api.get('/promotions');
export const createPromotion = (data) => api.post('/promotions', data);
export const updatePromotion = (id, data) => api.put(`/promotions/${id}`, data);
export const deletePromotion = (id) => api.delete(`/promotions/${id}`);

export const getPrices = () => api.get('/prices');
export const updatePrice = (data) => api.post('/prices', data);

export const getNotifications = (params) => api.get('/notifications', { params });
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put('/notifications/read-all');
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);
export const clearReadNotifications = () => api.delete('/notifications/clear-read');

export const getFeedback = () => api.get('/feedback');
export const createFeedback = (data) => api.post('/feedback', data);
export const deleteFeedback = (id) => api.delete(`/feedback/${id}`);
export const markFeedbackRead = (id) => api.put(`/feedback/${id}/read`);

export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);

export const getCustomers = (params) => api.get('/users/customers', { params });
export const getStaff = () => api.get('/users/staff');
export const getUserProfile = () => api.get('/users/profile');
export const updateUserProfile = (data) => api.put('/users/profile', data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const toggleUserActive = (id) => api.put(`/users/${id}/toggle-active`);

// ── Platform Feedback & tickets (FuelSync app itself → super admin) ──────
export const submitPlatformFeedback = (data) => api.post('/platform-feedback', data);
export const getAllPlatformFeedback = (params) => api.get('/platform-feedback', { params });
export const markPlatformFeedbackRead = (id) => api.put(`/platform-feedback/${id}/read`);
export const markAllPlatformFeedbackRead = () => api.put('/platform-feedback/read-all');
export const deletePlatformFeedback = (id) => api.delete(`/platform-feedback/${id}`);
export const getMyTickets = () => api.get('/platform-feedback/my-tickets');
export const getTicketById = (id) => api.get(`/platform-feedback/${id}`);
export const addTicketComment = (id, text) => api.post(`/platform-feedback/${id}/comments`, { text });
export const resolveTicket = (id, data) => api.put(`/platform-feedback/${id}/resolve`, data);

// ── Profile Change Requests ────────────────────────────────────
export const submitProfileChangeRequest = (data) => api.post('/profile-requests', data);
export const getMyProfileRequest        = ()     => api.get('/profile-requests/my');
export const getPumpProfileRequests     = (status) => api.get('/profile-requests', { params: { status } });
export const approveProfileRequest      = (id)   => api.put(`/profile-requests/${id}/approve`);
export const rejectProfileRequest       = (id, reason) => api.put(`/profile-requests/${id}/reject`, { reason });

// ── Referrals ──────────────────────────────────────────────────
export const getUserReferrals           = ()     => api.get('/users/referrals');

export const getShifts = () => api.get('/users/staff/shifts');

export const getInvoice = (transactionId) => api.get(`/transactions/invoices/${transactionId}`);
export const getAuditLogs = (params) => api.get('/users/audit-logs', { params });
