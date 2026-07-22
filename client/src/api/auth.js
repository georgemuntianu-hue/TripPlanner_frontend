// Cale salvare: client/src/api/auth.js

/**
 * 🌟 Preia dinamic URL-ul de backend (port 3001) în funcție de IP-ul din browser (PC/Mobil)
 */
const getApiBaseUrl = () => {
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    const host = window.location.hostname;
    return `http://${host}:3001`;
};

const API_AUTH_BASE = `${getApiBaseUrl()}/api/auth`;

/**
 * Helper general pentru apeluri HTTP autentificate.
 * Verifică automat dacă răspunsul este 401 (Unauthorized) și deloghează utilizatorul.
 */
export const fetchWithAuth = async (url, options = {}) => {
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
            console.warn("⚠️ Sesiune expirată sau token invalid (401). Delogare automată...");
            localStorage.removeItem('token');
            localStorage.removeItem('loginTime');

            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
            throw new Error("Sesiune expirată. A fost efectuată delogarea.");
        }

        return response;
    } catch (error) {
        throw error;
    }
};

/**
 * Autentificare Utilizator (Login)
 */
export const login = async (credentialsOrEmail, password) => {
    let emailValue = "";
    let passwordValue = "";

    if (typeof credentialsOrEmail === 'object' && credentialsOrEmail !== null) {
        emailValue = credentialsOrEmail.email || "";
        passwordValue = credentialsOrEmail.password || "";
    } else {
        emailValue = credentialsOrEmail || "";
        passwordValue = password || "";
    }

    // 🌟 Folosim adresa completă spre backend (ex: http://192.168.57.133:3001/api/auth/login)
    const response = await fetch(`${API_AUTH_BASE}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: emailValue.trim(),
            password: passwordValue
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || 'Email sau parolă incorectă.');
    }

    const data = await response.json();

    // Salvează token-ul în localStorage-ul browserului de pe telefon
    if (data.token) {
        localStorage.setItem('token', data.token);
    }

    return data;
};

/**
 * Înregistrare Utilizator Nou (Register)
 */
export const register = async (userData) => {
    const nameValue = userData.name || userData.username || userData.fullName;

    const payload = {
        name: nameValue ? nameValue.trim() : "",
        email: userData.email ? userData.email.trim() : "",
        password: userData.password
    };

    const response = await fetch(`${API_AUTH_BASE}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || 'Eroare la înregistrare.');
    }

    return response.json();
};