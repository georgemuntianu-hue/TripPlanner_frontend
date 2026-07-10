import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

// Listă de imagini premium de vacanță care se vor schimba în fundal
const BACKGROUND_IMAGES = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80', // Plajă Exotică / Ocean
    'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1920&q=80', // Savană / Safari
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80', // Bali / Junglă și palmieri
    'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1920&q=80'  /* Apus tropical */
];

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [bgIndex, setBgIndex] = useState(0);
    const { login } = useAuth();
    const navigate = useNavigate();

    // Temporizator: Schimbă imaginea de fundal la fiecare 5 secunde
    useEffect(() => {
        const interval = setInterval(() => {
            setBgIndex((prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = await loginApi(email, password);
            login(data.user, data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-wrap">
            {/* Imaginile de fundal animate */}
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
                    <p>Planifică următoarea ta aventură simplu și rapid.</p>
                </div>
                <div className="auth-right">
                    <div className="tab-row">
                        <span className="active">Login</span>
                        <Link to="/register">Înregistrare</Link>
                    </div>

                    <form onSubmit={handleSubmit}>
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
                        </div>

                        {error && <div className="error-banner">{error}</div>}

                        <button type="submit">Autentificare</button>
                    </form>
                </div>
            </div>
        </div>
    );
}