import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/auth';

const BACKGROUND_IMAGES = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80', // Plajă Exotică / Ocean
    'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1920&q=80', // Savană / Safari
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80', // Bali / Junglă și palmieri
    'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1920&q=80'  // Apus tropical
];

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [bgIndex, setBgIndex] = useState(0);

    const navigate = useNavigate();

    // Sincronizăm schimbarea fundalului la fiecare 6 secunde ca la Login
    useEffect(() => {
        const interval = setInterval(() => {
            setBgIndex((prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length);
        }, 6000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(name, email, password);
            // După înregistrare cu succes, trimitem user-ul direct spre Login
            navigate('/login');
        } catch (err) {
            setError(err.message || 'Înregistrarea a eșuat. Încearcă din nou.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            ...styles.container,
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url(${BACKGROUND_IMAGES[bgIndex]})`
        }}>
            <div className="form-card" style={styles.card}>
                <h2 style={styles.title}>Creare Cont</h2>
                <p style={styles.tagline}>Planifică-ți aventura de vis chiar astăzi!</p>

                {error && <div style={styles.error}>{error}</div>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Nume complet</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="George Munteanu"
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="nume@exemplu.com"
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Parolă</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" disabled={loading} style={styles.button}>
                        {loading ? 'Se creează contul...' : 'Înregistrare'}
                    </button>
                </form>

                <p style={styles.redirectText}>
                    Ai deja un cont? <Link to="/login" style={styles.link}>Conectează-te</Link>
                </p>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        transition: 'background-image 1.5s ease-in-out',
        padding: '16px',
        boxSizing: 'border-box'
    },
    card: {
        width: '100%',
        maxWidth: '420px',
        // Glassmorphism pur: fundal semi-transparent alb cu un efect puternic de blur în spate
        backgroundColor: 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: '16px',
        padding: '36px 28px',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)',
        border: '1px solid rgba(255, 255, 255, 0.4)',
        boxSizing: 'border-box'
    },
    title: {
        margin: '0 0 4px 0',
        color: '#081712',
        textAlign: 'center',
        fontSize: '2rem',
        fontWeight: '800',
        letterSpacing: '-0.5px'
    },
    tagline: {
        margin: '0 0 24px 0',
        color: '#4a5568',
        textAlign: 'center',
        fontSize: '0.95rem',
        fontWeight: '500'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
    },
    label: {
        color: '#2d3748',
        fontWeight: '600',
        fontSize: '0.85rem',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    input: {
        width: '100%',
        padding: '12px 14px',
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        fontSize: '0.95rem',
        color: '#0f172a',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        boxSizing: 'border-box',
        transition: 'all 0.2s',
        outline: 'none'
    },
    button: {
        width: '100%',
        padding: '14px',
        backgroundColor: '#2e7d32', // Un verde exotic și elegant
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginTop: '8px',
        boxSizing: 'border-box',
        boxShadow: '0 4px 12px rgba(46, 125, 50, 0.25)',
        transition: 'all 0.2s'
    },
    error: {
        backgroundColor: '#fef2f2',
        color: '#991b1b',
        border: '1px solid #fca5a5',
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '16px',
        fontSize: '0.9rem',
        textAlign: 'center',
        fontWeight: '500'
    },
    redirectText: {
        textAlign: 'center',
        marginTop: '24px',
        color: '#475569',
        fontSize: '0.9rem'
    },
    link: {
        color: '#2e7d32',
        textDecoration: 'none',
        fontWeight: 'bold'
    }
};

export default Register;