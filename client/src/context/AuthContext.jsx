import React, { createContext, useState, useContext, useEffect } from 'react';
import { login as apiLogin } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Helper pentru decodarea în siguranță a JWT-ului
    const decodeToken = (token) => {
        try {
            const base64Url = token.split('.')[1];
            if (!base64Url) return null;
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            return JSON.parse(jsonPayload);
        } catch (e) {
            console.error("Eroare decodare token:", e);
            return null;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('loginTime');
        setUser(null);
        if (window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decoded = decodeToken(token);
            if (decoded) {
                if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                    console.warn("Token expirat la inițializare.");
                    logout();
                } else {
                    setUser(decoded);
                }
            } else {
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const data = await apiLogin(email, password);
            if (data && data.token) {
                // 1. Salvăm token-ul în localStorage-ul telefonului
                localStorage.setItem('token', data.token);

                // 2. Decodăm token-ul imediat pentru a avea aceeași structură în tot React-ul
                const decoded = decodeToken(data.token);
                setUser(decoded || data.user);

                // 3. Oferim un mic răgaz browser-ului mobil să termine scrierea în localStorage
                await new Promise(resolve => setTimeout(resolve, 50));
            } else {
                throw new Error("Nu s-a primit un token valid de la server.");
            }
            return data;
        } catch (error) {
            throw error;
        }
    };

    const fetchWithAuth = async (url, options = {}) => {
        const token = localStorage.getItem('token');

        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, { ...options, headers });

            if (response.status === 401) {
                console.warn("⚠️ Token invalid sau expirat (401). Delogare automată...");
                logout();
                throw new Error("Sesiune expirată. A fost efectuat logout.");
            }

            return response;
        } catch (error) {
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, fetchWithAuth, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth trebuie utilizat în interiorul unui AuthProvider');
    }
    return context;
};