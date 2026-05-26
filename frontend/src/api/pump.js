import api from './index';

export const getMyPump = () => api.get('/pump/me');
export const updateMyPump = (data) => api.put('/pump/me', data);
export const getPumpStats = () => api.get('/pump/stats');
export const getJoinLink = () => api.get('/pump/join-link');
