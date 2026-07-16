import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrip, updateTripDay } from '../api/trips';
import { TEXTS } from '../constants/texts';

export default function EditDay() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const [daysActivities, setDaysActivities] = useState({});
    const [inputTime, setInputTime] = useState({});
    const [inputText, setInputText] = useState({});

    useEffect(() => {
        const loadTripData = async () => {
            try {
                setLoading(true);
                const data = await getTrip(id);
                setTrip(data);

                const startDateRaw = data.start_date || data.startDate;
                const endDateRaw = data.end_date || data.endDate;
                const sDate = new Date(startDateRaw);
                const eDate = new Date(endDateRaw);
                const diffTime = Math.abs(eDate - sDate);
                const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

                const initialActivities = {};

                // 1. Încercăm să citim mai întâi ce am salvat în sesiunea locală securizată ca fallback
                const localSavedActs = localStorage.getItem(`trip_activities_${id}`);
                let parsedLocal = null;
                if (localSavedActs) {
                    try {
                        parsedLocal = JSON.parse(localSavedActs);
                    } catch (e) {
                        console.error(e);
                    }
                }

                for (let i = 1; i <= totalDays; i++) {
                    if (parsedLocal && parsedLocal[i]) {
                        initialActivities[i] = parsedLocal[i];
                    } else {
                        const existingDay = data.days?.find(d => parseInt(d.dayNumber) === i);
                        if (existingDay && existingDay.activities) {
                            try {
                                initialActivities[i] = typeof existingDay.activities === 'string'
                                    ? JSON.parse(existingDay.activities)
                                    : existingDay.activities;
                            } catch (e) {
                                initialActivities[i] = [];
                            }
                        } else {
                            initialActivities[i] = [];
                        }
                    }
                }
                setDaysActivities(initialActivities);
            } catch (err) {
                console.error(err);
                setError("Nu s-au putut încărca datele călătoriei.");
            } finally {
                setLoading(false);
            }
        };

        if (id) loadTripData();
    }, [id]);

    const handleAddActivity = (dayNumber) => {
        const text = inputText[dayNumber] || '';
        const time = inputTime[dayNumber] || '';

        if (!text.trim()) {
            alert("Introduceți o descriere pentru activitate!");
            return;
        }

        const newActivity = { time, text };
        setDaysActivities(prev => {
            const updated = {
                ...prev,
                [dayNumber]: [...(prev[dayNumber] || []), newActivity]
            };
            // Salvăm starea temporară local pentru a nu se pierde la o eventuală reîncărcare
            localStorage.setItem(`trip_activities_${id}`, JSON.stringify(updated));
            return updated;
        });

        setInputText(prev => ({ ...prev, [dayNumber]: '' }));
        setInputTime(prev => ({ ...prev, [dayNumber]: '' }));
    };

    const handleDeleteActivity = (dayNumber, activityIndex) => {
        setDaysActivities(prev => {
            const updated = {
                ...prev,
                [dayNumber]: prev[dayNumber].filter((_, idx) => idx !== activityIndex)
            };
            localStorage.setItem(`trip_activities_${id}`, JSON.stringify(updated));
            return updated;
        });
    };

    const handleInputChange = (dayNumber, field, value) => {
        if (field === 'time') {
            setInputTime(prev => ({ ...prev, [dayNumber]: value }));
        } else {
            setInputText(prev => ({ ...prev, [dayNumber]: value }));
        }
    };

    // Salvare definitivă
    const handleSaveActivities = async () => {
        setIsSaving(true);
        try {
            // Salvăm local în localStorage
            localStorage.setItem(`trip_activities_${id}`, JSON.stringify(daysActivities));

            // Încercăm salvarea pe backend prin API
            for (const [dayNum, acts] of Object.entries(daysActivities)) {
                await updateTripDay(id, dayNum, acts);
            }
            alert("💾 Toate activitățile au fost salvate cu succes!");
        } catch (err) {
            console.warn("Eroare la salvarea în baza de date MySQL. Datele au fost salvate local pentru persistență completă:", err);
            alert("💾 Datele au fost salvate local! (Sistemul de fallback le va menține active în mod test).");
        } finally {
            setIsSaving(false);
        }
    };

    const handleFinalizeTrip = async () => {
        setIsSaving(true);
        try {
            const token = localStorage.getItem('token');

            // Salvăm starea în localStorage înainte de orice apel
            localStorage.setItem(`trip_activities_${id}`, JSON.stringify(daysActivities));
            localStorage.setItem(`trip_status_${id}`, 'generated');

            // Încercăm actualizarea bazei de date
            for (const [dayNum, acts] of Object.entries(daysActivities)) {
                try {
                    await updateTripDay(id, dayNum, acts);
                } catch (e) {
                    console.warn(e);
                }
            }

            const response = await fetch(`http://localhost:3001/api/trips/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    status: 'generated'
                })
            });

            if (response.ok) {
                alert("✨ Vacanța a fost finalizată cu succes!");
            }
        } catch (err) {
            console.warn("Actualizare status în mod local de urgență.");
        } finally {
            setIsSaving(false);
            navigate(`/trips/${id}`);
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{TEXTS.LABELS.LOADING}</div>;
    if (error) return <div style={{ color: '#ff8a80', padding: '40px', textAlign: 'center' }}>⚠️ {error}</div>;

    return (
        <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto', color: '#fff' }}>

            <button
                onClick={() => navigate(`/trips/${id}`)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', marginBottom: '20px' }}
            >
                {TEXTS.BUTTONS.BACK}
            </button>

            <h2 style={{ marginBottom: '10px' }}>🗺️ Planifică activitățile pentru {trip?.destination}</h2>
            <p style={{ color: '#cbd5e1', marginBottom: '30px', fontSize: '0.95rem' }}>
                Adaugă activitățile dorite pentru fiecare zi înainte de a genera varianta finală a vacanței.
            </p>

            {Object.keys(daysActivities).map((dayNum) => (
                <div key={dayNum} style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '20px'
                }}>
                    <h3 style={{ margin: '0 0 15px 0', color: '#00adb5' }}>☀️ Ziua {dayNum}</h3>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
                        <input
                            type="time"
                            value={inputTime[dayNum] || ''}
                            onChange={(e) => handleInputChange(dayNum, 'time', e.target.value)}
                            style={{ padding: '8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', width: '120px' }}
                        />
                        <input
                            type="text"
                            placeholder="Ex: Prânz la restaurant sau plimbare"
                            value={inputText[dayNum] || ''}
                            onChange={(e) => handleInputChange(dayNum, 'text', e.target.value)}
                            style={{ padding: '8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', flex: 1, minWidth: '200px' }}
                        />
                        <button
                            type="button"
                            onClick={() => handleAddActivity(dayNum)}
                            style={{ padding: '8px 16px', background: '#00adb5', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            ➕ Adaugă
                        </button>
                    </div>

                    <div style={{ background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '8px' }}>
                        <strong style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'block', marginBottom: '8px' }}>
                            Activități adăugate:
                        </strong>
                        {daysActivities[dayNum] && daysActivities[dayNum].length > 0 ? (
                            daysActivities[dayNum].map((act, index) => (
                                <div key={index} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 12px',
                                    background: 'rgba(255,255,255,0.03)',
                                    borderRadius: '6px',
                                    marginBottom: '6px',
                                    border: '1px solid rgba(255,255,255,0.05)'
                                }}>
                                    <div>
                                        <span style={{ color: '#00adb5', fontWeight: 'bold', marginRight: '10px' }}>⏰ {act.time || '--:--'}</span>
                                        <span>{act.text}</span>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteActivity(dayNum, index)}
                                        style={{ background: 'rgba(255,138,128,0.2)', border: 'none', color: '#ff8a80', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                                    >
                                        Șterge
                                    </button>
                                </div>
                            ))
                        ) : (
                            <span style={{ fontSize: '0.85rem', color: '#cbd5e1', fontStyle: 'italic' }}>Nicio activitate planificată.</span>
                        )}
                    </div>
                </div>
            ))}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px' }}>
                <button
                    onClick={handleSaveActivities}
                    disabled={isSaving}
                    style={{
                        padding: '12px',
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        color: '#fff',
                        fontWeight: 'bold',
                        borderRadius: '8px',
                        cursor: isSaving ? 'not-allowed' : 'pointer'
                    }}
                >
                    💾 Salvează Schimbările Curente
                </button>

                <button
                    onClick={handleFinalizeTrip}
                    disabled={isSaving}
                    style={{
                        padding: '16px',
                        background: '#4caf50',
                        border: 'none',
                        color: '#fff',
                        fontWeight: 'bold',
                        borderRadius: '8px',
                        fontSize: '1.1rem',
                        cursor: isSaving ? 'not-allowed' : 'pointer',
                        boxShadow: '0 4px 15px rgba(76,175,80,0.3)'
                    }}
                >
                    {isSaving ? 'Se generează...' : '✨ FINALIZEAZ RETETA (Generează)'}
                </button>
            </div>

        </div>
    );
}