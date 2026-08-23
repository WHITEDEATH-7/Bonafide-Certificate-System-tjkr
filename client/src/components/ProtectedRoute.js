import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (loading) return;

        if (!isAuthenticated) {
            navigate('/login', { replace: true });
            return;
        }

        if (user?.role === 'student' && user?.isFirstLogin && window.location.pathname !== '/reset-password') {
            navigate('/reset-password', { replace: true });
            return;
        }

        if (allowedRoles && !allowedRoles.includes(user?.role)) {
            navigate('/', { replace: true });
        }
    }, [loading, isAuthenticated, user, allowedRoles, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        return null;
    }

    return children;
};

export default ProtectedRoute;
