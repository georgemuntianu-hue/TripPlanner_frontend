// Cale salvare: client/src/components/Navbar.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Navbar() {
    const navigate = useNavigate();
    const { lang, changeLanguage } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const isLoggedIn = !!localStorage.getItem('token');

    return (
        <nav style={{
            background: 'rgba(15, 46, 36, 0.85)',
            backdropFilter: 'blur(12px)',
            padding: '18px 40px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            boxSizing: 'border-box'
        }}>
            {/* Secțiunea Stângă: Navigare Tradusă */}
            <div style={{ display: 'flex', gap: '32px' }}>
                <Link to="/dashboard" style={{
                    color: '#cbd5e1',
                    textDecoration: 'none',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    transition: 'color 0.25s ease'
                }}>
                    {t.NAVBAR?.DASHBOARD || "Dashboard"}
                </Link>
                <Link to="/places" style={{
                    color: '#cbd5e1',
                    textDecoration: 'none',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    transition: 'color 0.25s ease'
                }}>
                    {t.NAVBAR?.PLACES || "Places"}
                </Link>
            </div>

            {/* Secțiunea Dreaptă: Selector Limbă + Logout */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

                {/* Selector bilingv de limbi */}
                <div style={{
                    display: 'flex',
                    background: 'rgba(255, 255, 255, 0.05)',
                    padding: '3px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <button
                        onClick={() => changeLanguage('ro')}
                        style={{
                            background: lang === 'ro' ? '#14b8a6' : 'transparent',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        🇷🇴 RO
                    </button>
                    <button
                        onClick={() => changeLanguage('en')}
                        style={{
                            background: lang === 'en' ? '#14b8a6' : 'transparent',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        🇬🇧 EN
                    </button>
                </div>

                {/* Butonul de Deconectare */}
                {isLoggedIn && (
                    <button
                        onClick={handleLogout}
                        style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            color: '#fca5a5',
                            padding: '8px 16px',
                            borderRadius: '8px',
                            fontWeight: '600',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {t.NAVBAR?.LOGOUT || 'Deconectare'}
                    </button>
                )}
            </div>
        </nav>
    );
}