import api from './index';

export const getPlatformStats = () => api.get('/super-admin/stats');
export const getAllPumps = (params) => api.get('/super-admin/pumps', { params });
export const getPumpById = (id) => api.get(`/super-admin/pumps/${id}`);
export const suspendPump = (id) => api.put(`/super-admin/pumps/${id}/suspend`);
export const activatePump = (id) => api.put(`/super-admin/pumps/${id}/activate`);
export const updateSubscription = (id, data) => api.put(`/super-admin/pumps/${id}/subscription`, data);
export const getAllUsers = (params) => api.get('/super-admin/users', { params });
