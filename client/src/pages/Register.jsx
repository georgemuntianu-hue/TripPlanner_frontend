// Cale salvare: client/src/pages/Register.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            return setError(lang === 'ro' ? 'Numele este obligatoriu.' : 'Name is required.');
        }

        if (password !== confirmPassword) {
            return setError(lang === 'ro' ? 'Parolele nu coincid.' : 'Passwords do not match.');
        }

        setLoading(true);
        try {
            const response = await registerApi({
                name: name.trim(),
                email: email.trim(),
                password
            });

            if (response && response.token) {
                localStorage.setItem('token', response.token);
            }

            navigate('/dashboard');
        } catch (err) {
            console.error("Eroare la register:", err);
            setError(err.message || (lang === 'ro' ? 'Eroare la crearea contului.' : 'Error creating account.'));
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
                /* 🌟 STIL TITLU SI CENTRARE PERFECTĂ IDENTICĂ CU DASHBOARD/LOGIN */
                .responsive-register-title {
                    font-size: 3.2rem !important;
                    font-weight: 900 !important;
                    color: #ffffff !important;
                    letter-spacing: 2px !important;
                    text-shadow: 0 4px 14px rgba(0, 0, 0, 0.85) !important;
                    margin: 0 0 15px 0 !important;
                    text-align: center !important;
                }

                @media (max-width: 768px) {
                    .responsive-register-title {
                        font-size: 1.8rem !important;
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
                <h1 className="main-travel-title responsive-register-title">
                    {lang === 'ro' ? "ÎNREGISTRARE" : "REGISTER"}
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="search-horizontal-bar"
                    style={{
                        flexDirection: 'column',
                        padding: '25px 30px',
                        gap: '12px',
                        width: '100%',
                        margin: 0,
                        boxSizing: 'border-box'
                    }}
                >
                    {error && <p style={{ color: '#e53e3e', textAlign: 'center', margin: 0, fontWeight: 'bold' }}>{error}</p>}

                    <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                        <label>{lang === 'ro' ? "NUME COMPLET" : "FULL NAME"}</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder={lang === 'ro' ? "Ex: Ion Popescu" : "e.g. John Doe"} />
                    </div>

                    <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                        <label>EMAIL</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="nume@exemplu.com" />
                    </div>

                    <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                        <label>{lang === 'ro' ? "PAROLĂ" : "PASSWORD"}</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
                    </div>

                    <div className="search-field-segment" style={{ borderRight: 'none' }}>
                        <label>{lang === 'ro' ? "CONFIRMĂ PAROLA" : "CONFIRM PASSWORD"}</label>
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="••••••••" />
                    </div>

                    <button type="submit" className="search-submit-btn" disabled={loading} style={{ marginTop: '5px' }}>
                        {loading ? "..." : (lang === 'ro' ? "CREEAZĂ CONT" : "CREATE ACCOUNT")}
                    </button>

                    <p style={{ textAlign: 'center', color: '#1e293b', fontSize: '0.88rem', margin: '4px 0 0 0' }}>
                        {lang === 'ro' ? "Ai deja cont?" : "Already have an account?"} <Link to="/login">{lang === 'ro' ? "Conectează-te" : "Login"}</Link>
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