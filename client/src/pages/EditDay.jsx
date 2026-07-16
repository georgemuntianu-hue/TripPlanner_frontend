import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrip, updateTripDay } from '../api/trips';
import { TEXTS } from '../constants/texts'; // Importăm constantele

export default function EditDay() {
    const { id, dayId } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [activities, setActivities] = useState([]);
    const [time, setTime] = useState('');
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [displayDayNumber, setDisplayDayNumber] = useState(1);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getTrip(id);
                if (data && Array.isArray(data.days)) {
                    setTrip(data);

                    const currentDay = data.days.find(d =>
                        String(d.id) === String(dayId) || String(d.dayNumber) === String(dayId)
                    );

                    if (currentDay) {
                        let rawActivities = [];
                        if (currentDay.activities) {
                            if (Array.isArray(currentDay.activities)) {
                                rawActivities = currentDay.activities;
                            } else if (typeof currentDay.activities === 'string') {
                                try {
                                    rawActivities = JSON.parse(currentDay.activities);
                                } catch (e) {
                                    console.error(e);
                                }
                            }
                        }
                        setActivities(rawActivities);
                        setDisplayDayNumber(currentDay.dayNumber || 1);
                    } else {
                        const fallbackDay = data.days[parseInt(dayId)];
                        if (fallbackDay) {
                            let rawActivities = [];
                            if (fallbackDay.activities) {
                                if (Array.isArray(fallbackDay.activities)) {
                                    rawActivities = fallbackDay.activities;
                                } else if (typeof fallbackDay.activities === 'string') {
                                    try {
                                        rawActivities = JSON.parse(fallbackDay.activities);
                                    } catch (e) {
                                        console.error(e);
                                    }
                                }
                            }
                            setActivities(rawActivities);
                            setDisplayDayNumber(fallbackDay.dayNumber || (parseInt(dayId) + 1));
                        }
                    }
                }
            } catch (err) {
                console.error(err);
            }
        };
        if (id) load();
    }, [id, dayId]);

    const save = async () => {
        if (!trip) return;
        setLoading(true);
        try {
            await updateTripDay(id, dayId, activities);
            navigate(`/trips/${id}`);
        } catch (err) {
            console.error(err);
            alert(`${TEXTS.MESSAGES.ERROR_SAVE_MYSQL}\n\nDetalii: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '24px', maxWidth: '600px', margin: '0 auto', color: '#fff' }}>
            <button
                onClick={() => navigate(`/trips/${id}`)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', marginBottom: '20px' }}
            >
                {TEXTS.BUTTONS.BACK}
            </button>

            <h2 style={{ marginBottom: '20px' }}>Editează Ziua {displayDayNumber}</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(255,255,255,0.08)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{TEXTS.LABELS.ACTIVITY_TIME}</label>
                    <input
                        type="time"
                        onChange={(e) => setTime(e.target.value)}
                        value={time}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff' }}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{TEXTS.LABELS.DESCRIPTION}</label>
                    <input
                        placeholder="Ex: Vizită la obiective"
                        onChange={(e) => setText(e.target.value)}
                        value={text}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff' }}
                    />
                </div>
                <button
                    type="button"
                    onClick={() => {
                        if (text.trim()) {
                            setActivities([...activities, { time, text }]);
                            setText('');
                            setTime('');
                        }
                    }}
                    style={{ padding: '12px', background: '#00adb5', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}
                >
                    {TEXTS.BUTTONS.ADD_ACTIVITY}
                </button>
            </div>

            <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>{TEXTS.LABELS.TEMPORARY_ACTIVITIES}</h3>

            {activities.length > 0 ? (
                activities.map((a, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', marginTop: '10px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div>
                            <span style={{ color: '#00adb5', fontWeight: 'bold', marginRight: '15px' }}>⏰ {a.time || '--:--'}</span>
                            <span>{a.text}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActivities(activities.filter((_, idx) => idx !== i))}
                            style={{ background: '#ff8a80', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
                        >
                            {TEXTS.BUTTONS.DELETE}
                        </button>
                    </div>
                ))
            ) : (
                <p style={{ color: '#cbd5e1', fontStyle: 'italic' }}>{TEXTS.LABELS.NO_ACTIVITIES_TEMP}</p>
            )}

            <button
                onClick={save}
                disabled={loading}
                style={{ width: '100%', marginTop: '30px', padding: '15px', background: '#4caf50', border: 'none', color: '#fff', fontWeight: 'bold', borderRadius: '8px', fontSize: '1.1rem', cursor: loading ? 'not-allowed' : 'pointer' }}
            >
                {loading ? TEXTS.LABELS.SAVING : TEXTS.BUTTONS.SAVE_DAY}
            </button>
        </div>
    );
}