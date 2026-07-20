import React, { createContext, useState, useContext, useEffect } from 'react';
import { login as apiLogin } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('loginTime');
        setUser(null);
        // Redirecționăm la login dacă e nevoie
        if (window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
    };

    useEffect(() => {
        // La pornirea aplicației, verificăm dacă avem deja un token valid în browser
        const token = localStorage.getItem('token');
        if (token) {
            try {
                // Decodăm sumar token-ul pentru a extrage datele utilizatorului
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                    atob(base64)
                        .split('')
                        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                        .join('')
                );
                const decoded = JSON.parse(jsonPayload);

                // Verificăm dacă token-ul e expirat (exp e în secunde)
                if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                    console.warn("Token expirat la inițializare.");
                    logout();
                } else {
                    setUser(decoded);
                }
            } catch (e) {
                console.error("Token-ul stocat este invalid:", e);
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const data = await apiLogin(email, password);
            if (data.token) {
                localStorage.setItem('token', data.token);
            }
            setUser(data.user);
            return data;
        } catch (error) {
            throw error;
        }
    };

    // 🌟 PASUL 4 DIN TASK: Helper-ul fetchWithAuth definit cu gestionare 401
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

            // Dacă serverul întoarce 401 (Unauthorized / Token Expirat), executăm logout()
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