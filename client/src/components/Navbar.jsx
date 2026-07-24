import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { TEXTS } from '../constants/texts';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { lang, changeLanguage } = useLanguage();
    const { user } = useAuth();
    const t = TEXTS[lang] || TEXTS.ro;

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        setIsMenuOpen(false);
        localStorage.removeItem('token');
        navigate('/login');
    };

    // Verificăm dacă există un token valid
    const token = localStorage.getItem('token');
    const hasToken = !!token && token !== 'undefined' && token !== 'null';

    // Verificăm calea curentă
    const currentPath = location.pathname.toLowerCase();

    // Este pagină de auth dacă URL-ul conține "login", "register" sau e pe ruta principală
    const isAuthPage = currentPath.includes('login') ||
        currentPath.includes('register') ||
        currentPath === '/';

    // Se consideră conectat DOAR dacă are token valid, user existent și NU e pe o pagină de Auth
    const isActuallyLoggedIn = hasToken && !!user?.email && !isAuthPage;

    const handleNavClick = () => {
        setIsMenuOpen(false);
    };

    const footerTranslations = {
        ro: {
            rights: "Toate drepturile rezervate.",
            helpCenter: "🆘 Asistență"
        },
        en: {
            rights: "All rights reserved.",
            helpCenter: "🆘 Support"
        }
    };

    const currentFooter = footerTranslations[lang] || footerTranslations.ro;

    return (
        <>
            <nav className="desktop-and-mobile-nav">
                <style>{`
                    .desktop-and-mobile-nav {
                        background: rgba(15, 46, 36, 0.85);
                        backdrop-filter: blur(12px);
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
                        background: rgba(255, 255, 255, 0.08);
                        border: 1px solid rgba(255, 255, 255, 0.15);
                        border-radius: 6px;
                        color: #fff;
                        font-size: 1.2rem; /* 👈 Mai mic */
                        cursor: pointer;
                        padding: 4px 10px; /* 👈 Mai compact */
                        line-height: 1;
                    }

                    /* --- FOOTER FIX --- */
                    .footer-contact-bar {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        width: 100%;
                        background: rgba(15, 46, 36, 0.98);
                        backdrop-filter: blur(12px);
                        -webkit-backdrop-filter: blur(12px);
                        border-top: 1px solid rgba(255, 255, 255, 0.15);
                        padding: 8px 24px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        z-index: 9998;
                        box-sizing: border-box;
                        color: #cbd5e1;
                        font-size: 0.82rem;
                    }

                    .footer-left {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                    }

                    .help-btn-link {
                        color: #fff;
                        text-decoration: none;
                        background: rgba(20, 184, 166, 0.2);
                        border: 1px solid #14b8a6;
                        padding: 5px 12px;
                        border-radius: 6px;
                        font-weight: 600;
                        font-size: 0.8rem;
                        transition: all 0.2s ease;
                        white-space: nowrap;
                    }

                    .help-btn-link:hover {
                        background: #14b8a6;
                        color: #fff;
                    }

                    /* 🌟 OPTIMIZARE MOBIL: MENIU ALINIAT LA STÂNGA ȘI ELEMENTE MAI MICI */
                    @media (max-width: 768px) {
                        .desktop-and-mobile-nav {
                            padding: 12px 18px;
                        }

                        .hamburger-btn-mobile {
                            display: block;
                        }

                        .nav-desktop-wrapper {
                            display: ${isMenuOpen ? 'flex' : 'none'};
                            position: absolute;
                            top: 100%;
                            left: 0;
                            width: 100%;
                            background: rgba(15, 46, 36, 0.98);
                            flex-direction: column;
                            padding: 16px 20px;
                            gap: 16px;
                            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                            box-shadow: 0 15px 25px rgba(0,0,0,0.5);
                            box-sizing: border-box;
                            align-items: flex-start; /* 👈 Aliniat în stânga */
                        }

                        .nav-left-sec, .nav-right-sec {
                            flex-direction: column !important;
                            width: 100%;
                            gap: 12px !important;
                            align-items: flex-start !important; /* 👈 Aliniat în stânga */
                        }

                        .lang-btn-box {
                            width: auto;
                        }

                        .logout-btn-nav {
                            width: auto;
                            padding: 6px 14px !important;
                            font-size: 0.8rem !important;
                        }

                        .footer-contact-bar {
                            padding: 6px 14px;
                            font-size: 0.72rem;
                        }

                        .help-btn-link {
                            padding: 4px 8px;
                            font-size: 0.75rem;
                        }
                    }
                `}</style>

                {/* Brand */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 'auto' }}>
                    <Link to={isActuallyLoggedIn ? "/dashboard" : "/login"} onClick={handleNavClick} style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.05rem' }}>
                        ✈️ TripPlanner
                    </Link>
                </div>

                {/* Buton Meniu Mobil (mai mic) */}
                {isActuallyLoggedIn && (
                    <button
                        className="hamburger-btn-mobile"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Meniu"
                    >
                        {isMenuOpen ? '✕' : '☰'}
                    </button>
                )}

                <div className="nav-desktop-wrapper">
                    <div className="nav-left-sec" style={{ display: 'flex', gap: '32px' }}>
                        {isActuallyLoggedIn && (
                            <>
                                <Link to="/dashboard" onClick={handleNavClick} style={{ color: '#cbd5e1', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}>
                                    {t.NAVBAR?.DASHBOARD || "Dashboard"}
                                </Link>
                                <Link to="/places" onClick={handleNavClick} style={{ color: '#cbd5e1', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}>
                                    {t.NAVBAR?.PLACES || "Places"}
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="nav-right-sec" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        {/* Selector limbi */}
                        <div className="lang-btn-box" style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.05)', padding: '2px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <button onClick={() => { changeLanguage('ro'); handleNavClick(); }} style={{ background: lang === 'ro' ? '#14b8a6' : 'transparent', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                🇷🇴 RO
                            </button>
                            <button onClick={() => { changeLanguage('en'); handleNavClick(); }} style={{ background: lang === 'en' ? '#14b8a6' : 'transparent', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                🇬🇧 EN
                            </button>
                        </div>

                        {/* Logout */}
                        {isActuallyLoggedIn && (
                            <button onClick={handleLogout} className="logout-btn-nav" style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', fontSize: '0.8rem', cursor: 'pointer' }}>
                                {t.NAVBAR?.LOGOUT || 'Deconectare'}
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* BARA DE JOS */}
            {isActuallyLoggedIn && (
                <footer className="footer-contact-bar">
                    <div className="footer-left">
                        © {new Date().getFullYear()} <strong>TripPlanner</strong>. {currentFooter.rights}
                    </div>

                    <div className="footer-right">
                        <Link to="/help" className="help-btn-link">
                            {currentFooter.helpCenter}
                        </Link>
                    </div>
                </footer>
            )}
        </>
    );
}