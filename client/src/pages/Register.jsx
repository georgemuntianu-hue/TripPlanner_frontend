import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/auth'; // Importăm direct din API!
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
            // Apelăm direct funcția din API
            const response = await registerApi({
                name: name.trim(),
                email: email.trim(),
                password
            });

            // Dacă serverul a întors token, îl salvăm ca să fie logat automat
            if (response && response.token) {
                localStorage.setItem('token', response.token);
            }

            // Redirecționăm la dashboard sau login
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
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <h1 className="page-title-compact">{lang === 'ro' ? "ÎNREGISTRARE" : "REGISTER"}</h1>

            <form onSubmit={handleSubmit} className="search-horizontal-bar" style={{ flexDirection: 'column', padding: '30px', gap: '20px', maxWidth: '400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                {error && <p style={{ color: '#e53e3e', textAlign: 'center', margin: 0, fontWeight: 'bold' }}>{error}</p>}

                <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                    <label>{lang === 'ro' ? "NUME COMPLET" : "FULL NAME"}</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder={lang === 'ro' ? "Ex: Ion Popescu" : "e.g. John Doe"} />
                </div>

                <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                    <label>EMAIL</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>

                <div className="search-field-segment" style={{ borderRight: 'none', borderBottom: '1px solid #ddd' }}>
                    <label>{lang === 'ro' ? "PAROLĂ" : "PASSWORD"}</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>

                <div className="search-field-segment" style={{ borderRight: 'none' }}>
                    <label>{lang === 'ro' ? "CONFIRMĂ PAROLA" : "CONFIRM PASSWORD"}</label>
                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>

                <button type="submit" className="search-submit-btn" disabled={loading}>
                    {loading ? "..." : (lang === 'ro' ? "CREEAZĂ CONT" : "CREATE ACCOUNT")}
                </button>

                <p style={{ textAlign: 'center', color: '#1e293b', fontSize: '0.9rem' }}>
                    {lang === 'ro' ? "Ai deja cont?" : "Already have an account?"} <Link to="/login">{lang === 'ro' ? "Conectează-te" : "Login"}</Link>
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