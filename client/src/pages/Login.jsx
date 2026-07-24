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
                position: 'relative',
                minHeight: '100vh',
                width: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden'
            }}
        >
            <style>{`
                /* 🌟 STIL TITLU SI CENTRARE PERFECTĂ */
                .responsive-login-title {
                    font-size: 3.2rem !important;
                    font-weight: 900 !important;
                    color: #ffffff !important;
                    letter-spacing: 2px !important;
                    text-shadow: 0 4px 14px rgba(0, 0, 0, 0.85) !important;
                    margin: 0 0 15px 0 !important;
                    text-align: center !important;
                }

                @media (max-width: 768px) {
                    .responsive-login-title {
                        font-size: 2rem !important;
                        letter-spacing: 1px !important;
                    }
                    .side-social-bar {
                        display: none !important;
                    }
                }
            `}</style>

            {/* 🌟 CONTAINER CENTRAT FIX PE MIJLOCUL ECRANULUI */}
            <div
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '100%',
                    maxWidth: '420px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    zIndex: 10,
                    padding: '0 20px',
                    boxSizing: 'border-box'
                }}
            >
                <h1 className="main-travel-title responsive-login-title">
                    {lang === 'ro' ? "AUTENTIFICARE" : "LOGIN"}
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="search-horizontal-bar"
                    style={{
                        flexDirection: 'column',
                        padding: '25px 30px',
                        gap: '15px',
                        width: '100%',
                        margin: 0,
                        boxSizing: 'border-box'
                    }}
                >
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

                    <button type="submit" className="search-submit-btn" disabled={loading} style={{ marginTop: '5px' }}>
                        {loading ? "..." : (lang === 'ro' ? "CONECTEAZĂ-TE" : "LOG IN")}
                    </button>

                    <p style={{ textAlign: 'center', color: '#1e293b', fontSize: '0.88rem', margin: '5px 0 0 0' }}>
                        {lang === 'ro' ? "Nu ai un cont?" : "Don't have an account?"} <Link to="/register">{lang === 'ro' ? "Înregistrează-te" : "Register"}</Link>
                    </p>
                </form>
            </div>

            {/* Bara Socială */}
            <div
                className="side-social-bar"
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