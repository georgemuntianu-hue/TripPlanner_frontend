import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Folosim contextul proaspăt reparat

const BACKGROUND_IMAGES = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1920&q=80'
];

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [bgIndex, setBgIndex] = useState(0);

    const navigate = useNavigate();
    const { login } = useAuth(); // Apelăm funcția corectă din context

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
            // Această linie va apela noul context, va salva token-ul JWT real și va debloca securitatea
            await login(email, password);

            // SALVĂM TIMPUL LOGĂRII pentru expirarea automată după 24 de ore
            localStorage.setItem('loginTime', new Date().getTime().toString());

            // Te duce direct în Dashboard, fără blocaje!
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Email sau parolă incorectă.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            ...styles.container,
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${BACKGROUND_IMAGES[bgIndex]})`
        }}>
            <div className="form-card" style={styles.card}>
                <h2 style={styles.title}>Autentificare</h2>

                {error && <div style={styles.error}>{error}</div>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="nume@exemplu.com"
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Parolă</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" disabled={loading} style={styles.button}>
                        {loading ? 'Se conectează...' : 'Conectare'}
                    </button>
                </form>

                <p style={styles.redirectText}>
                    Nu ai un cont? <Link to="/register" style={styles.link}>Înregistrează-te</Link>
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
        maxWidth: '400px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '32px 24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        boxSizing: 'border-box'
    },
    title: {
        margin: '0 0 24px 0',
        color: '#000000',
        textAlign: 'center',
        fontSize: '1.8rem',
        fontWeight: 'bold'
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
        fontSize: '0.9rem'
    },
    input: {
        width: '100%',
        padding: '12px',
        border: '1px solid #cbd5e1',
        borderRadius: '6px',
        fontSize: '1rem',
        color: '#000000',
        backgroundColor: '#ffffff',
        boxSizing: 'border-box'
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#1976d2',
        color: '#ffffff',
        border: 'none',
        borderRadius: '6px',
        fontSize: '1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginTop: '8px',
        boxSizing: 'border-box',
    },
    error: {
        backgroundColor: '#ffebee',
        color: '#c62828',
        padding: '12px',
        borderRadius: '6px',
        marginBottom: '16px',
        fontSize: '0.9rem',
        textAlign: 'center',
        fontWeight: '500'
    },
    redirectText: {
        textAlign: 'center',
        marginTop: '20px',
        color: '#4a5568',
        fontSize: '0.9rem'
    },
    link: {
        color: '#1976d2',
        textDecoration: 'none',
        fontWeight: 'bold'
    }
};

export default Login;