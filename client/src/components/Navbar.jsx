import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/places">Places</Link>

            {/* Afișează butonul de Logout doar dacă utilizatorul este logat */}
            {token ? (
                <button
                    onClick={handleLogout}
                    style={{
                        background: 'transparent',
                        border: '1px solid #14b8a6',
                        color: '#14b8a6',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        marginLeft: 'auto',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => { e.target.style.background = '#14b8a6'; e.target.style.color = '#fff'; }}
                    onMouseOut={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#14b8a6'; }}
                >
                    Deconectare
                </button>
            ) : (
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '15px' }}>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>
            )}
        </nav>
    );
}