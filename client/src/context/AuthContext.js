import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import axios from '../utils/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    // Login function - memoized to prevent re-renders
    const login = useCallback(async (enrollmentId, password, loginAs) => {
        try {
            const response = await axios.post('/auth/login', {
                enrollmentId,
                password,
                loginAs
            });

            const { token: newToken, user: newUser } = response.data;

            // Store in state
            setToken(newToken);
            setUser(newUser);

            // Store in localStorage
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    }, []);

    // Logout function - memoized to prevent re-renders
    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }, []);

    // Update password for first time logged in student
    const updateFirstTimePassword = useCallback(async (newPassword) => {
        try {
            const response = await axios.post('/auth/reset-password-first-time', {
                newPassword
            });

            if (response.data.success) {
                const updatedUser = response.data.user;
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                return { success: true };
            }
            return { success: false, message: 'Password update failed' };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Password update failed'
            };
        }
    }, []);

    // Memoize the context value to prevent infinite re-renders
    const value = useMemo(() => ({
        user,
        token,
        loading,
        login,
        logout,
        updateFirstTimePassword,
        isAuthenticated: !!token,
        isStudent: user?.role === 'student',
        isHOD: user?.role === 'hod',
        isRegistrar: user?.role === 'registrar',
        isAdmin: user?.role === 'hod' || user?.role === 'registrar'
    }), [user, token, loading, login, logout, updateFirstTimePassword]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
