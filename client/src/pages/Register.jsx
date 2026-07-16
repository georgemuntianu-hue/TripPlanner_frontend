import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../api/auth';

export default function Register() {
    // 1. Definim state-urile pentru fiecare input din formular
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validare simplă pe frontend
        if (!name.trim() || !email.trim() || !password.trim()) {
            setError('Toate campurile sunt obligatorii.');
            return;
        }

        try {
            // 2. Trimitem exact obiectul pe care îl așteaptă funcția ta din auth.js
            const userData = {
                name: name.trim(),
                email: email.trim(),
                password: password.trim()
            };

            await register(userData);

            alert('Cont creat cu succes!');
            navigate('/login');
        } catch (err) {
            console.error("Eroare la înregistrare:", err);
            setError(err.message || 'Eroare la înregistrare. Încearcă din nou.');
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0f172a' }}>
            <div style={{ background: '#1e293b', padding: '40px', borderRadius: '12px', width: '100%', maxWidth: '400px' }}>
                <h2 style={{ color: '#fff', textAlign: 'center', marginBottom: '20px' }}>Creare Cont</h2>
                <p style={{ color: '#cbd5e1', textAlign: 'center', fontSize: '0.9rem', marginBottom: '20px' }}>Planifică-ți aventura de vis chiar astăzi!</p>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '10px', borderRadius: '6px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <label style={{ color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 'bold' }}>NUME COMPLET</label>
                        <input
                            type="text"
                            placeholder="George Munteanu"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <label style={{ color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 'bold' }}>EMAIL</label>
                        <input
                            type="email"
                            placeholder="mnt1@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <label style={{ color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 'bold' }}>PAROLĂ</label>
                        <input
                            type="password"
                            placeholder="••••••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
                        />
                    </div>

                    <button
                        type="submit"
                        style={{ background: '#10b981', color: '#fff', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}
                    >
                        Înregistrare
                    </button>
                </form>
            </div>
        </div>
    );
}