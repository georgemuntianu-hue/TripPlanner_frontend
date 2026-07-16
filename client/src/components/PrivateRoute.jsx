import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    const hasToken = !!localStorage.getItem('token');

    // Dacă încă se încarcă starea utilizatorului, afișăm un mesaj scurt de încărcare
    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#fff' }}>
                Se încarcă...
            </div>
        );
    }

    // TE LASĂ SĂ TRECI dacă ești marcat ca autentificat în React SAU dacă ai deja un token valid în browser
    if (isAuthenticated || hasToken) {
        return children;
    }

    // Dacă nu ești logat și nu ai nici token, abia atunci te trimite pe ecranul cu palmier
    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <span style={{ fontSize: '3rem' }}>🌴</span>
                <h2 style={styles.title}>Bine ați venit!</h2>
                <p style={styles.text}>
                    Pentru a putea planifica următoarea ta aventură și pentru a accesa serviciile noastre premium, este necesar să te autentifici în contul tău.
                </p>
                <Navigate to="/login" replace />
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        padding: '16px'
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '40px 24px',
        maxWidth: '450px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
    },
    title: {
        color: '#081712',
        fontSize: '1.8rem',
        margin: '16px 0'
    },
    text: {
        color: '#4a5568',
        fontSize: '1rem',
        lineHeight: '1.6',
        marginBottom: '24px'
    }
};

export default PrivateRoute;