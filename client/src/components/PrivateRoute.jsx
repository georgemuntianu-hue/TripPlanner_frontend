import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
    const { token, loading } = useAuth();

    // 1. Cât timp se verifică token-ul din localStorage, arătăm spinner-ul
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                backgroundColor: '#0f2e24'
            }}>
                <div className="spinner"></div>
                <style>{`
          .spinner {
            border: 4px solid rgba(255, 255, 255, 0.1);
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border-left-color: #14b8a6;
            animation: spin 1s linear infinite;
          }
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
            </div>
        );
    }

    // 2. Dacă NU există token, afișăm ecranul elegant de Welcome
    if (!token) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 'calc(100vh - 80px)',
                padding: '20px'
            }}>
                <div style={{
                    background: 'rgba(255, 255, 255, 0.98)',
                    padding: '50px 40px',
                    borderRadius: '24px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                    textAlign: 'center',
                    maxWidth: '500px',
                    width: '100%'
                }}>
                    <h2 style={{
                        color: '#0f2e24',
                        fontSize: '2.2rem',
                        fontWeight: '800',
                        marginBottom: '16px'
                    }}>
                        🌴 Bine ați venit!
                    </h2>

                    <p style={{
                        color: '#475569',
                        fontSize: '1.1rem',
                        lineHeight: '1.6', /* Corectat aici: fără cratimă */
                        marginBottom: '30px'
                    }}>
                        Pentru a putea planifica următoarea ta aventură și pentru a accesa serviciile noastre premium, este necesar să te autentifici în contul tău.
                    </p>

                    <Link to="/login" style={{
                        display: 'inline-block',
                        background: 'linear-gradient(135deg, #0f2e24 0%, #1e6b52 100%)',
                        color: '#ffffff',
                        textDecoration: 'none',
                        padding: '16px 32px',
                        fontSize: '1.05rem',
                        fontWeight: '700',
                        borderRadius: '12px',
                        boxShadow: '0 10px 20px rgba(15, 46, 36, 0.2)',
                        transition: 'transform 0.2s, box-shadow 0.2s'
                    }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        Mergi la Autentificare
                    </Link>
                </div>
            </div>
        );
    }

    // 3. Dacă utilizatorul este logat, randează direct Dashboard-ul
    return children;
}