import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { loginUser as apiLogin, registerPump as apiRegisterPump, registerCustomer as apiRegisterCustomer, registerStaff as apiRegisterStaff, logoutUser as apiLogout } from '../api/auth';
import { getMyPump } from '../api/pump';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [pump, setPump] = useState(null);
    const [loading, setLoading] = useState(true);

    const saveUser = (data) => {
        setUser(data);
        localStorage.setItem('userInfo', JSON.stringify(data));

        // Save pump branding separately for quick access
        if (data.pumpId) {
            const pumpInfo = {
                _id: data.pumpId,
                name: data.pumpName,
                slug: data.pumpSlug,
                themeColor: data.themeColor,
                logo: data.logo,
                subscriptionPlan: data.subscriptionPlan,
                subscriptionStatus: data.subscriptionStatus,
                ownerName: data.ownerName || null,
                ownerEmail: data.ownerEmail || null,
                ownerPhone: data.ownerPhone || null
            };
            setPump(pumpInfo);
            localStorage.setItem('pumpInfo', JSON.stringify(pumpInfo));
        }
    };

    const login = async (email, password) => {
        const { data } = await apiLogin(email, password);
        saveUser(data);
        return data;
    };

    const registerPump = async (formData) => {
        const { data } = await apiRegisterPump(formData);
        saveUser(data);
        return data;
    };

    const registerCustomer = async (formData) => {
        const { data } = await apiRegisterCustomer(formData);
        saveUser(data);
        return data;
    };

    const registerStaff = async (formData) => {
        const { data } = await apiRegisterStaff(formData);
        return data;
    };

    const refreshUser = useCallback(async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
            if (!userInfo?.token) return;

            if (userInfo.pumpId) {
                const { data: pumpData } = await getMyPump();
                const updatedPump = {
                    _id: pumpData._id,
                    name: pumpData.name,
                    slug: pumpData.slug,
                    themeColor: pumpData.themeColor,
                    logo: pumpData.logo,
                    subscriptionPlan: pumpData.subscriptionPlan,
                    subscriptionStatus: pumpData.subscriptionStatus,
                    ownerName: pumpData.ownerName || null,
                    ownerEmail: pumpData.businessEmail || null,
                    ownerPhone: pumpData.phone || null
                };
                setPump(updatedPump);
                localStorage.setItem('pumpInfo', JSON.stringify(updatedPump));
            }
        } catch (error) {
            console.error('Error refreshing user:', error);
        }
    }, []);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
        if (userInfo) {
            setUser(userInfo);
            // Restore pump info if available
            const pumpInfo = JSON.parse(localStorage.getItem('pumpInfo') || 'null');
            if (pumpInfo) setPump(pumpInfo);
            refreshUser();
        }
        setLoading(false);
    }, [refreshUser]);

    const logout = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
            if (userInfo?.token) {
                await apiLogout();
            }
        } catch (error) {
            console.error('Server logout failed:', error);
        }
        localStorage.removeItem('userInfo');
        localStorage.removeItem('pumpInfo');
        setUser(null);
        setPump(null);
    };

    // Role helpers
    const isSuperAdmin = user?.role === 'superadmin';
    const isOwner = user?.role === 'owner';
    const isStaff = user?.role === 'staff';
    const isCustomer = user?.role === 'customer';
    const isOwnerOrStaff = isOwner || isStaff;

    return (
        <AuthContext.Provider value={{
            user,
            pump,
            loading,
            login,
            logout,
            registerPump,
            registerCustomer,
            registerStaff,
            refreshUser,
            isSuperAdmin,
            isOwner,
            isStaff,
            isCustomer,
            isOwnerOrStaff
        }}>
            {children}
        </AuthContext.Provider>
    );
};
