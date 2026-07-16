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
        throw new Error(errorData.message || 'Email sau parolă incorectă.');
    }

    const data = await response.json();

    if (data.token) {
        localStorage.setItem('token', data.token);
    }

    return data;
};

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
        throw new Error(errorData.message || 'Eroare la înregistrare');
    }

    return response.json();
};