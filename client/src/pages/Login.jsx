import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Email sau parolă incorectă.');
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
                position: 'relative', // Obligatoriu pentru ancorarea barei de marginea pozei
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <h1 className="page-title-compact">{t.LOGIN?.TITLE || "AUTENTIFICARE"}</h1>

            <form onSubmit={handleSubmit} className="search-horizontal-bar" style={{ flexDirection: 'column', padding: '30px', gap: '20px', maxWidth: '400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                {error && <p style={{ color: '#e53e3e', textAlign: 'center' }}>{error}</p>}

                <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                    <label>EMAIL</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>

                <div className="search-field-segment" style={{ borderRight: 'none' }}>
                    <label>PASSWORD</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>

                <button type="submit" className="search-submit-btn">
                    {loading ? "..." : (t.LOGIN?.BUTTON || "CONECTEAZĂ-TE")}
                </button>

                <p style={{ textAlign: 'center', color: '#1e293b', fontSize: '0.9rem' }}>
                    {lang === 'ro' ? "Nu ai cont?" : "No account?"} <Link to="/register">{lang === 'ro' ? "Înregistrează-te" : "Register"}</Link>
                </p>
            </form>

            {/* 🌟 Bara Socială - Poziționată absolut la right: 0. Se oprește unde se termină poza */}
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