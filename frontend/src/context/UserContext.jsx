import { createContext, useContext, useState, useEffect } from 'react';
import { userAPI } from '../utils/api';

const UserContext = createContext();

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within UserProvider');
    }
    return context;
};

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load user from localStorage
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const updateUser = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const refreshUser = async () => {
        try {
            const response = await userAPI.getProfile();
            const userData = response.data;
            updateUser(userData);
            return userData;
        } catch (error) {
            console.error('Failed to refresh user:', error);
            return null;
        }
    };

    const clearUser = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const value = {
        user,
        loading,
        updateUser,
        refreshUser,
        clearUser,
    };

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
