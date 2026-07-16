import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getTrips, deleteTrip } from '../api/trips';
import { TEXTS } from '../constants/texts'; // Importăm constantele

export default function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadAllTrips = async () => {
        try {
            setLoading(true);
            const data = await getTrips();
            setTrips(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError(TEXTS.MESSAGES.ERROR_LOAD_TRIPS);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAllTrips();
    }, [location.key]);

    const handleDelete = async (id) => {
        if (!window.confirm(TEXTS.MESSAGES.CONFIRM_DELETE)) return;
        try {
            await deleteTrip(id);
            setTrips(trips.filter(t => t.id !== id));
        } catch (err) {
            alert(TEXTS.MESSAGES.ERROR_DELETE_TRIP);
        }
    };

    const totalTrips = trips.length;
    const uniqueDestinations = new Set(trips.map(t => t.destination?.trim().toLowerCase()).filter(Boolean)).size;
    const totalDays = trips.reduce((sum, t) => sum + (Array.isArray(t.days) ? t.days.length : 0), 0);

    return (
        <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{TEXTS.LABELS.TRIP_PLANNER_DASHBOARD}</h2>
            </div>

            {/* CELE 3 CHENARE STATISTICI */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                    <p style={{ margin: '0 0 5px 0', color: '#cbd5e1', fontSize: '0.9rem', textTransform: 'uppercase' }}>{TEXTS.LABELS.TOTAL_TRIPS}</p>
                    <h3 style={{ margin: '0', fontSize: '2rem', color: '#00adb5' }}>{totalTrips}</h3>
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                    <p style={{ margin: '0 0 5px 0', color: '#cbd5e1', fontSize: '0.9rem', textTransform: 'uppercase' }}>{TEXTS.LABELS.UNIQUE_LOCATIONS}</p>
                    <h3 style={{ margin: '0', fontSize: '2rem', color: '#4caf50' }}>{uniqueDestinations}</h3>
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                    <p style={{ margin: '0 0 5px 0', color: '#cbd5e1', fontSize: '0.9rem', textTransform: 'uppercase' }}>{TEXTS.LABELS.TOTAL_DAYS}</p>
                    <h3 style={{ margin: '0', fontSize: '2rem', color: '#ffa000' }}>{totalDays}</h3>
                </div>
            </div>

            <button
                onClick={() => navigate('/trips/create')}
                style={{ width: '100%', padding: '15px', background: '#00adb5', border: 'none', color: '#fff', fontWeight: 'bold', borderRadius: '8px', fontSize: '1.1rem', cursor: 'pointer', marginBottom: '30px' }}
            >
                {TEXTS.BUTTONS.PLAN_NEW_TRIP}
            </button>

            {loading ? (
                <p style={{ textAlign: 'center' }}>{TEXTS.LABELS.LOADING}</p>
            ) : error ? (
                <p style={{ color: '#ff8a80', textAlign: 'center' }}>{error}</p>
            ) : trips.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {trips.map((t) => (
                        <div key={t.id} style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            padding: '24px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            minHeight: '180px'
                        }}>
                            <div>
                                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.3rem' }}>✈️ {t.destination}</h3>
                                <p style={{ margin: '0', color: '#cbd5e1', fontSize: '0.95rem' }}>
                                    {TEXTS.LABELS.STATUS} <strong style={{ color: t.status === 'generated' ? '#4caf50' : '#ffa000' }}>
                                        {t.status || 'draft'}
                                    </strong>
                                </p>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                                <button
                                    onClick={() => navigate(`/trips/${t.id}`)}
                                    style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                    {TEXTS.BUTTONS.VIEW}
                                </button>
                                <button
                                    onClick={() => handleDelete(t.id)}
                                    style={{ padding: '10px 16px', background: '#ff8a80', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer' }}
                                >
                                    {TEXTS.BUTTONS.DELETE}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p style={{ textAlign: 'center', color: '#cbd5e1', fontStyle: 'italic' }}>Nicio călătorie salvată.</p>
            )}
        </div>
    );
}