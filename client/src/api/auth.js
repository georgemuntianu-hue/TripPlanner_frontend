// Cale salvare: client/src/api/auth.js

/**
 * Helper general pentru apeluri HTTP autentificate (Pasul 4 din Task).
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

        // 🌟 PASUL 4: Dacă token-ul a expirat sau este invalid (401), facem delogarea automată
        if (response.status === 401) {
            console.warn("⚠️ Sesiune expirată sau token invalid (401). Delogare automată...");
            localStorage.removeItem('token');
            localStorage.removeItem('loginTime');

            // Redirecționăm utilizatorul către pagina de login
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

    const response = await fetch('/api/auth/login', {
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
        // În caz că backend-ul a dat 500 generic sau altă eroare de validare
        throw new Error(errorData.error || errorData.message || 'Email sau parolă incorectă.');
    }

    const data = await response.json();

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

    const response = await fetch('/api/auth/register', {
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