import api from './index';

export const loginUser = (email, password) =>
    api.post('/auth/login', { email, password });

export const logoutUser = () =>
    api.post('/auth/logout');

export const registerPump = (data) =>
    api.post('/auth/register-pump', data);

export const registerCustomer = (data) =>
    api.post('/auth/register-customer', data);

export const registerStaff = (data) =>
    api.post('/auth/register-staff', data);

export const getPumpBySlug = (slug) =>
    api.get(`/auth/pump-info/${slug}`);

export const forgotPassword = (email) =>
    api.post('/auth/forgotpassword', { email });

export const resetPassword = (token, password) =>
    api.put(`/auth/resetpassword/${token}`, { password });
