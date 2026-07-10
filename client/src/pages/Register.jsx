import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

const BACKGROUND_IMAGES = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1920&q=80'
];

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [bgIndex, setBgIndex] = useState(0);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const interval = setInterval(() => {
            setBgIndex((prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const getPasswordStrength = () => {
        if (!password) return { label: '', color: 'transparent', width: '0%' };
        if (password.length < 6) return { label: 'Slabă (minim 6 caractere)', color: '#ff4d4d', width: '33%' };
        if (password.length < 10) return { label: 'Medie', color: '#ffad33', width: '66%' };
        return { label: 'Puternică', color: '#2db300', width: '100%' };
    };

    const strength = getPasswordStrength();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = await registerApi(name, email, password);
            login(data.user, data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-wrap">
            {BACKGROUND_IMAGES.map((imgUrl, index) => (
                <div
                    key={imgUrl}
                    className={`auth-bg-slide ${index === bgIndex ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${imgUrl})` }}
                />
            ))}

            <div className="auth-shell">
                <div className="auth-left">
                    <h2>TripPlanner</h2>
                    <p>Alătură-te comunității și organizează-ți călătoriile.</p>
                </div>
                <div className="auth-right">
                    <div className="tab-row">
                        <Link to="/login">Login</Link>
                        <span className="active">Înregistrare</span>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Nume Complet</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Parolă</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            {password && (
                                <div style={{ marginTop: '5px' }}>
                                    <div style={{ background: '#eee', height: '5px', width: '100%', borderRadius: '3px' }}>
                                        <div style={{ background: strength.color, height: '5px', width: strength.width, borderRadius: '3px', transition: 'all 0.3s' }}></div>
                                    </div>
                                    <small style={{ color: strength.color }}>{strength.label}</small>
                                </div>
                            )}
                        </div>

                        {error && <div className="error-banner">{error}</div>}

                        <button type="submit">Creează Cont</button>
                    </form>
                </div>
            </div>
        </div>
    );
}