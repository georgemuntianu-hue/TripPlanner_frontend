import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi } from '../api/auth'; // Importă apelul tău de API pentru login

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // La prima pornire a aplicației, verificăm dacă avem deja un token salvat
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch (e) {
                    console.error("Eroare la parsarea utilizatorului din localStorage", e);
                    // În caz de eroare, curățăm datele corupte
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    // Funcția de Login corectă
    const login = async (email, password) => {
        setLoading(true);
        try {
            // Trimitem cererea la backend prin intermediul funcției tale din api/auth
            const data = await loginApi(email, password);

            // Asigurăm extragerea corectă a token-ului JWT din răspunsul serverului
            const token = data.token || data.accessToken;
            const userData = data.user || { email };

            if (!token) {
                throw new Error("Serverul nu a returnat niciun token valid!");
            }

            // SALVĂM TOKEN-UL REAL (nu parola!) în browser
            localStorage.setItem('token', token);
            localStorage.setItem('authToken', token);
            localStorage.setItem('user', JSON.stringify(userData));

            // Actualizăm starea globală a aplicației
            setUser(userData);
            return data;
        } catch (error) {
            // Dacă autentificarea eșuează, curățăm resturile vechi
            localStorage.removeItem('token');
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            setUser(null);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Funcția de Deconectare (Logout)
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, loading }}>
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