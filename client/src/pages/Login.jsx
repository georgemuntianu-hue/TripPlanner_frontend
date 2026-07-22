// Cale salvare: client/src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password) {
            return setError(lang === 'ro' ? 'Vă rugăm să completați toate câmpurile.' : 'Please fill in all fields.');
        }

        setLoading(true);
        try {
            const data = await loginApi(email.trim(), password);

            if (data && data.token) {
                localStorage.setItem('token', data.token);
            }

            navigate('/dashboard');
        } catch (err) {
            console.error("Eroare la login:", err);
            setError(err.message || (lang === 'ro' ? 'Email sau parolă incorectă.' : 'Invalid email or password.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="app-canvas"
            style={{
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <h1 className="page-title-compact">{lang === 'ro' ? "AUTENTIFICARE" : "LOGIN"}</h1>

            <form onSubmit={handleSubmit} className="search-horizontal-bar" style={{ flexDirection: 'column', padding: '30px', gap: '20px', maxWidth: '400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                {error && <p style={{ color: '#e53e3e', textAlign: 'center', margin: 0, fontWeight: 'bold' }}>{error}</p>}

                <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                    <label>{lang === 'ro' ? "ADRESĂ EMAIL" : "EMAIL ADDRESS"}</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="nume@exemplu.com"
                    />
                </div>

                <div className="search-field-segment" style={{ borderRight: 'none' }}>
                    <label>{lang === 'ro' ? "PAROLĂ" : "PASSWORD"}</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                    />
                </div>

                <button type="submit" className="search-submit-btn" disabled={loading}>
                    {loading ? "..." : (lang === 'ro' ? "CONECTEAZĂ-TE" : "LOG IN")}
                </button>

                <p style={{ textAlign: 'center', color: '#1e293b', fontSize: '0.9rem' }}>
                    {lang === 'ro' ? "Nu ai un cont?" : "Don't have an account?"} <Link to="/register">{lang === 'ro' ? "Înregistrează-te" : "Register"}</Link>
                </p>
            </form>

            {/* Bara Socială */}
            <div
                style={{
                    position: 'absolute',
                    right: '0px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 99,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '25px',
                    alignItems: 'center',
                    padding: '30px 12px',
                    background: 'rgba(21, 28, 32, 0.95)',
                    borderTopLeftRadius: '16px',
                    borderBottomLeftRadius: '16px',
                    width: '45px',
                    boxSizing: 'border-box'
                }}
            >
                <a href="https://facebook.com" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem' }}>𝕗</a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem' }}>📷</a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem' }}>🐦</a>
            </div>
        </div>
    );
}