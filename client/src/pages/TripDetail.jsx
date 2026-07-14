import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrip } from '../api/trips';

const TripDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTripData = async () => {
            try {
                setLoading(true);
                const data = await getTrip(id);
                setTrip(data);
            } catch (err) {
                setError(err.message);
                if (err.message.includes('expirată') || err.message.includes('401')) {
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchTripData();
        }
    }, [id, navigate]);

    if (loading) {
        return <div style={{ ...styles.messageContainer, color: '#222222' }}>Se încarcă detaliile călătoriei...</div>;
    }

    if (error) {
        return (
            <div style={styles.messageContainer}>
                <div style={styles.errorCard}>
                    <p>⚠️ {error}</p>
                    <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>Inapoi la Dashboard</button>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>← Înapoi</button>
                <h1 style={styles.title}>{trip?.destination}</h1>
            </div>

            <div style={styles.infoCard}>
                <p style={{ color: '#222222', margin: 0 }}><strong>📅 Perioadă:</strong> {new Date(trip?.start_date).toLocaleDateString('ro-RO')} - {new Date(trip?.end_date).toLocaleDateString('ro-RO')}</p>
            </div>

            <h2 style={styles.sectionTitle}>Planul pe zile</h2>

            <div style={styles.daysList}>
                {trip?.days && trip.days.length > 0 ? (
                    trip.days.map((day) => (
                        <div key={day.id || day.dayId} style={styles.dayCard}>
                            <h3 style={styles.dayTitle}>Ziua {day.day_number}</h3>
                            <p style={styles.dayText}><strong>☀️ Dimineață:</strong> {day.morning}</p>
                            <p style={styles.dayText}><strong>🌤️ Amiază:</strong> {day.afternoon}</p>
                            <p style={styles.dayText}><strong>🌙 Seară:</strong> {day.evening}</p>
                            <p style={styles.dayText}><strong>📝 Activități generale:</strong> {day.activities}</p>

                            <button
                                style={styles.editBtn}
                                onClick={() => navigate(`/trips/${trip.id}/edit-day/${day.dayId || day.id}`)}
                            >
                                Editează Activitățile
                            </button>
                        </div>
                    ))
                ) : (
                    <p style={{ color: '#222222' }}>Nu s-au găsit zile generate pentru această călătorie.</p>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '900px',
        margin: '0 auto',
        padding: '24px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '20px'
    },
    title: {
        margin: 0,
        fontSize: '2rem',
        color: '#222222'
    },
    infoCard: {
        backgroundColor: '#f1f3f5',
        padding: '16px',
        borderRadius: '8px',
        marginBottom: '24px',
        border: '1px solid #e2e8f0'
    },
    sectionTitle: {
        fontSize: '1.4rem',
        color: '#222222',
        marginBottom: '16px'
    },
    daysList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    dayCard: {
        border: '1px solid #dee2e6',
        borderRadius: '8px',
        padding: '16px',
        backgroundColor: '#ffffff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    dayTitle: {
        margin: '0 0 12px 0',
        color: '#111111',
        fontSize: '1.2rem',
        borderBottom: '1px solid #edf2f7',
        paddingBottom: '6px'
    },
    dayText: {
        color: '#222222', // Forțează culoarea textului să fie vizibilă pe fundalul alb
        margin: '6px 0',
        fontSize: '1rem'
    },
    messageContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px',
        fontSize: '1.2rem'
    },
    errorCard: {
        textAlign: 'center',
        color: '#c62828'
    },
    backBtn: {
        padding: '8px 16px',
        backgroundColor: '#e9ecef',
        color: '#222222',
        border: '1px solid #cbd5e1',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    editBtn: {
        marginTop: '12px',
        padding: '8px 16px',
        backgroundColor: '#f39c12',
        color: '#ffffff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold'
    }
};

export default TripDetail;