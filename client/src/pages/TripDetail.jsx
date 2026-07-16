import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getTrip, updateTrip } from '../api/trips';
import { TEXTS } from '../constants/texts'; // Importăm constantele

export default function TripDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadTripData = async () => {
        try {
            setLoading(true);
            const data = await getTrip(id);
            setTrip(data);
        } catch (err) {
            console.error(err);
            setError(TEXTS.MESSAGES.ERROR_LOAD_TRIP);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) loadTripData();
    }, [id, location.key]);

    const handleFinalize = async () => {
        if (!trip) return;
        try {
            setLoading(true);
            const payload = {
                destination: trip.destination,
                status: 'generated'
            };
            const updated = await updateTrip(id, payload);
            setTrip(prev => ({ ...prev, status: 'generated' }));
        } catch (err) {
            console.error(err);
            alert(TEXTS.MESSAGES.ERROR_FINALIZE);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '20px', textAlign: 'center' }}>{TEXTS.LABELS.LOADING}</div>;
    if (error) return <div style={{ color: '#ff8a80', padding: '20px', textAlign: 'center' }}>⚠️ {error}</div>;
    if (!trip) return <div style={{ color: '#fff', padding: '20px', textAlign: 'center' }}>{TEXTS.MESSAGES.TRIP_NOT_FOUND}</div>;

    return (
        <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto', color: '#fff' }}>
            <button
                onClick={() => navigate('/dashboard')}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', marginBottom: '20px' }}
            >
                {TEXTS.BUTTONS.BACK_DASHBOARD}
            </button>

            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '16px', margin: '20px 0', border: '1px solid rgba(255,255,255,0.1)' }}>
                <h1 style={{ margin: '0 0 10px 0' }}>✈️ {trip.destination}</h1>
                <p style={{ margin: '0 0 15px 0', color: '#cbd5e1' }}>{TEXTS.LABELS.STATUS} <strong style={{ color: trip.status === 'generated' ? '#4caf50' : '#ffa000' }}>{trip.status || 'draft'}</strong></p>
                {trip.status !== 'generated' && (
                    <button
                        onClick={handleFinalize}
                        style={{ width: '100%', padding: '12px', background: '#4caf50', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        {TEXTS.BUTTONS.FINALIZE_TRIP}
                    </button>
                )}
            </div>

            {(trip.days || []).map((day, i) => {
                const mysqlDayId = day.id || day.dayNumber || i;

                let activitiesArray = [];
                if (day && day.activities) {
                    if (Array.isArray(day.activities)) {
                        activitiesArray = day.activities;
                    } else if (typeof day.activities === 'string') {
                        try {
                            activitiesArray = JSON.parse(day.activities);
                        } catch (e) {
                            console.error(e);
                        }
                    }
                }

                return (
                    <div key={day.id || i} style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        padding: '20px',
                        borderRadius: '12px',
                        marginBottom: '15px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#fff'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '10px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Ziua {day.dayNumber || (i + 1)}</span>
                            <button
                                onClick={() => navigate(`/trips/${id}/edit-day/${mysqlDayId}`)}
                                style={{ background: '#00adb5', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                {TEXTS.BUTTONS.EDIT}
                            </button>
                        </div>

                        {activitiesArray.length > 0 ? (
                            activitiesArray.map((act, j) => (
                                <div key={j} style={{ display: 'flex', gap: '15px', margin: '8px 0', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px' }}>
                                    <span style={{ color: '#00adb5', fontWeight: 'bold' }}>⏰ {act.time || '--:--'}</span>
                                    <span style={{ color: '#fff' }}>{act.text}</span>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#cbd5e1', margin: '5px 0', fontStyle: 'italic' }}>{TEXTS.LABELS.NO_ACTIVITIES_DAY}</p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}