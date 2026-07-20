// Cale salvare: client/src/components/Navbar.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Navbar() {
    const navigate = useNavigate();
    const { lang, changeLanguage } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    // Stare pentru deschiderea/închiderea meniului pe mobil
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        setIsMenuOpen(false);
        localStorage.removeItem('token');
        navigate('/login');
    };

    const isLoggedIn = !!localStorage.getItem('token');

    const handleNavClick = () => {
        setIsMenuOpen(false); // Închide meniul la click pe mobil
    };

    return (
        <nav className="desktop-and-mobile-nav">
            <style>{`
                /* 🌟 STILUL ORIGINAL PENTRU DESKTOP (Rămâne neschimbat) */
                .desktop-and-mobile-nav {
                    background: rgba(15, 46, 36, 0.85);
                    backdropFilter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    padding: 18px 40px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    box-sizing: border-box;
                    width: 100%;
                    position: relative;
                    z-index: 9999;
                }

                .nav-desktop-wrapper {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                }

                .hamburger-btn-mobile {
                    display: none;
                    background: transparent;
                    border: none;
                    color: #fff;
                    font-size: 1.8rem;
                    cursor: pointer;
                    padding: 0;
                    line-height: 1;
                }

                /* 🌟 ADAPTARE EXCLUSIVĂ PENTRU ECRANE DE TELEFON (< 768px) */
                @media (max-width: 768px) {
                    .desktop-and-mobile-nav {
                        padding: 14px 20px;
                    }

                    .hamburger-btn-mobile {
                        display: block; /* Afișăm butonul ☰ doar pe mobil */
                    }

                    .nav-desktop-wrapper {
                        display: ${isMenuOpen ? 'flex' : 'none'};
                        position: absolute;
                        top: 100%;
                        left: 0;
                        width: 100%;
                        background: rgba(15, 46, 36, 0.98);
                        flex-direction: column;
                        padding: 20px;
                        gap: 20px;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                        box-shadow: 0 15px 25px rgba(0,0,0,0.5);
                        box-sizing: border-box;
                    }

                    .nav-left-sec, .nav-right-sec {
                        flex-direction: column !important;
                        width: 100%;
                        gap: 15px !important;
                        align-items: center !important;
                    }

                    .lang-btn-box {
                        width: 100%;
                        justify-content: center;
                    }

                    .logout-btn-nav {
                        width: 100%;
                        text-align: center;
                    }
                }
            `}</style>

            {/* Titlu / Brand pe mobil sau în stânga */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 'auto' }}>
                <Link to="/dashboard" onClick={handleNavClick} style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    ✈️ TripPlanner
                </Link>
            </div>

            {/* Butonul ☰ care apare DOAR pe mobil */}
            <button
                className="hamburger-btn-mobile"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Meniu"
            >
                {isMenuOpen ? '✕' : '☰'}
            </button>

            {/* Wrapper-ul principal care pe Desktop stă fix cum era înainte */}
            <div className="nav-desktop-wrapper">

                {/* Secțiunea Stângă: Navigare Tradusă */}
                <div className="nav-left-sec" style={{ display: 'flex', gap: '32px' }}>
                    <Link to="/dashboard" onClick={handleNavClick} style={{
                        color: '#cbd5e1',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.95rem',
                        transition: 'color 0.25s ease'
                    }}>
                        {t.NAVBAR?.DASHBOARD || "Dashboard"}
                    </Link>
                    <Link to="/places" onClick={handleNavClick} style={{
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
                <div className="nav-right-sec" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

                    {/* Selector bilingv de limbi */}
                    <div className="lang-btn-box" style={{
                        display: 'flex',
                        background: 'rgba(255, 255, 255, 0.05)',
                        padding: '3px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                        <button
                            onClick={() => { changeLanguage('ro'); handleNavClick(); }}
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
                            onClick={() => { changeLanguage('en'); handleNavClick(); }}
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
                            className="logout-btn-nav"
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

            </div>
        </nav>
    );
}