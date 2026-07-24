import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { user, loading, logout } = useAuth();

    // Verificăm dacă există token și dacă este încă VALID (ne-expirat)
    const isTokenValid = () => {
        const token = localStorage.getItem('token');
        if (!token) return false;

        try {
            // Decodăm payload-ul token-ului JWT
            const base64Url = token.split('.')[1];
            if (!base64Url) return false;

            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            const decoded = JSON.parse(jsonPayload);

            // Verificăm timestamp-ul de expirare (exp este în secunde)
            if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                console.warn("⚠️ Token-ul a expirat! Delogare din PrivateRoute...");
                if (typeof logout === 'function') logout();
                else localStorage.removeItem('token');
                return false;
            }

            return true;
        } catch (err) {
            console.error("❌ Token invalid în PrivateRoute:", err);
            localStorage.removeItem('token');
            return false;
        }
    };

    // Dacă încă se încarcă starea utilizatorului din AuthContext
    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#fff' }}>
                Se încarcă...
            </div>
        );
    }

    const hasValidToken = isTokenValid();

    // TE LASĂ SĂ TRECI doar dacă user-ul există în context SAU dacă token-ul din browser este valid
    if (user || hasValidToken) {
        return children;
    }

    // Dacă token-ul lipsește sau a expirat, redirecționăm la /login
    return <Navigate to="/login" replace />;
};

export default PrivateRoute;