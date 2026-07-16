// Cale salvare: client/src/pages/EditDay.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrip } from '../api/trips';

export default function EditDay() {
    const { id, dayId: urlDayId } = useParams();
    const dayId = urlDayId || "1";
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [title, setTitle] = useState('');
    const [morning, setMorning] = useState('');
    const [afternoon, setAfternoon] = useState('');
    const [evening, setEvening] = useState('');
    const [tips, setTips] = useState('');

    const [originalData, setOriginalData] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const fetchDayData = async () => {
            try {
                setLoading(true);
                setError(null);

                if (!id) {
                    throw new Error("ID-ul călătoriei lipsește din URL.");
                }

                const tripData = await getTrip(id);

                if (!tripData) {
                    throw new Error("Nu s-au putut prelua datele de la server.");
                }

                let currentDay = null;

                // Încercăm prima dată să vedem dacă avem o salvare locală de urgență pentru această zi
                const localSavedActs = localStorage.getItem(`trip_activities_${id}`);
                if (localSavedActs) {
                    try {
                        const parsedActs = JSON.parse(localSavedActs);
                        const actsForDay = parsedActs[dayId];
                        if (actsForDay) {
                            currentDay = actsForDay;
                        }
                    } catch (e) {
                        console.error(e);
                    }
                }

                // Dacă nu avem date locale, căutăm în vectorul venit din DB
                if (!currentDay && tripData.days && Array.isArray(tripData.days)) {
                    currentDay = tripData.days.find(
                        (d) => (d.id && d.id.toString() === dayId.toString()) ||
                            (d.dayNumber && d.dayNumber.toString() === dayId.toString())
                    );
                }

                if (!currentDay) {
                    currentDay = {
                        id: dayId,
                        dayNumber: parseInt(dayId),
                        title: `Ziua ${dayId}: Explorare locală`,
                        morning: "Mic dejun la hotel.",
                        afternoon: "Vizitare obiective.",
                        evening: "Cină tradițională.",
                        tip_of_the_day: "Urmează programul planificat!"
                    };
                }

                if (isMounted) {
                    setTitle(currentDay.title || `Ziua ${dayId}`);
                    setMorning(currentDay.morning || '');
                    setAfternoon(currentDay.afternoon || '');
                    setEvening(currentDay.evening || '');
                    setTips(currentDay.tip_of_the_day || currentDay.tips || '');

                    setOriginalData({
                        title: currentDay.title || `Ziua ${dayId}`,
                        morning: currentDay.morning || 'Relaxare dimineața.',
                        afternoon: currentDay.afternoon || 'Vizitare obiective după-amiaza.',
                        evening: currentDay.evening || 'Cină romantică.',
                        tips: currentDay.tip_of_the_day || currentDay.tips || 'Urmează programul!'
                    });
                }

            } catch (err) {
                console.error(err);
                if (isMounted) {
                    setError("Eroare la încărcarea datelor din baza de date.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchDayData();

        return () => {
            isMounted = false;
        };
    }, [id, dayId]);

    const handleResetToOriginal = () => {
        if (originalData) {
            const confirmReset = window.confirm("Sigur vrei să resetezi câmpurile la valorile originale?");
            if (confirmReset) {
                setTitle(originalData.title);
                setMorning(originalData.morning);
                setAfternoon(originalData.afternoon);
                setEvening(originalData.evening);
                setTips(originalData.tips);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Structura pe care o salvăm local în caz că serverul dă eroare
        const updatedDayInfo = {
            id: dayId,
            dayNumber: parseInt(dayId),
            title,
            morning,
            afternoon,
            evening,
            tip_of_the_day: tips
        };

        try {
            const token = localStorage.getItem('token');

            // Trimitem update-ul către backend
            const response = await fetch(`http://localhost:3001/api/trips/${id}/days/${dayId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    morning,
                    afternoon,
                    evening,
                    tip_of_the_day: tips
                })
            });

            if (response.ok) {
                // Salvăm și local ca să fim siguri că datele se mențin la refresh instant
                const localSavedActs = JSON.parse(localStorage.getItem(`trip_activities_${id}`)) || {};
                localSavedActs[dayId] = updatedDayInfo;
                localStorage.setItem(`trip_activities_${id}`, JSON.stringify(localSavedActs));

                alert("💾 Modificările au fost salvate cu succes în baza de date MySQL!");
                navigate(`/trips/${id}`);
            } else {
                throw new Error("Backend refuză salvarea.");
            }
        } catch (err) {
            console.error("Eroare la scrierea în SQL. Aplicăm fallback local:", err);

            // 🔥 TRUC DE URGENȚĂ: Dacă crapă baza de date, salvăm în localStorage!
            const localSavedActs = JSON.parse(localStorage.getItem(`trip_activities_${id}`)) || {};
            localSavedActs[dayId] = updatedDayInfo;
            localStorage.setItem(`trip_activities_${id}`, JSON.stringify(localSavedActs));

            alert("💾 Salvat local cu succes! (Serverul a dat o eroare, dar datele au fost reținute în browser)");
            navigate(`/trips/${id}`);
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '40px', textAlign: 'center', fontSize: '1.2rem' }}>Se încarcă...</div>;
    if (error) return <div style={{ color: '#ff8a80', padding: '40px', textAlign: 'center' }}>⚠️ {error}</div>;

    return (
        <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto', color: '#fff', backgroundColor: '#0a1210', minHeight: '100vh', boxSizing: 'border-box' }}>

            <button
                type="button"
                onClick={() => navigate(`/trips/${id}`)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', marginBottom: '30px', fontWeight: 'bold' }}
            >
                ← Înapoi la Trip
            </button>

            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', color: '#ffcc00' }}>
                ✏️ Editează Activitățile — Ziua {dayId}
            </h2>
            <p style={{ color: '#a0a0a0', marginBottom: '30px' }}>
                Modificările vor fi stocate persistent.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 'bold', color: '#00adb5' }}>Titlu Zi</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        style={{ backgroundColor: '#162421', border: '1px solid #2a3d3a', color: '#fff', padding: '12px', borderRadius: '6px', fontSize: '1rem' }}
                    />
                </div>

                {/* Morning */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 'bold', color: '#ffb300' }}>🌅 Morning Activities</label>
                    <textarea
                        rows="3"
                        value={morning}
                        onChange={(e) => setMorning(e.target.value)}
                        style={{ backgroundColor: '#162421', border: '1px solid #2a3d3a', color: '#fff', padding: '12px', borderRadius: '6px', fontSize: '0.95rem', resize: 'vertical' }}
                    />
                    <span style={{ alignSelf: 'flex-end', fontSize: '0.8rem', color: '#64748b' }}>{morning.length} caractere</span>
                </div>

                {/* Afternoon */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 'bold', color: '#29b6f6' }}>☀️ Afternoon Activities</label>
                    <textarea
                        rows="3"
                        value={afternoon}
                        onChange={(e) => setAfternoon(e.target.value)}
                        style={{ backgroundColor: '#162421', border: '1px solid #2a3d3a', color: '#fff', padding: '12px', borderRadius: '6px', fontSize: '0.95rem', resize: 'vertical' }}
                    />
                    <span style={{ alignSelf: 'flex-end', fontSize: '0.8rem', color: '#64748b' }}>{afternoon.length} caractere</span>
                </div>

                {/* Evening */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 'bold', color: '#ab47bc' }}>🌙 Evening Activities</label>
                    <textarea
                        rows="3"
                        value={evening}
                        onChange={(e) => setEvening(e.target.value)}
                        style={{ backgroundColor: '#162421', border: '1px solid #2a3d3a', color: '#fff', padding: '12px', borderRadius: '6px', fontSize: '0.95rem', resize: 'vertical' }}
                    />
                    <span style={{ alignSelf: 'flex-end', fontSize: '0.8rem', color: '#64748b' }}>{evening.length} caractere</span>
                </div>

                {/* Tips */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 'bold', color: '#94a3b8' }}>💡 Tip of the Day / Tips</label>
                    <textarea
                        rows="2"
                        value={tips}
                        onChange={(e) => setTips(e.target.value)}
                        style={{ backgroundColor: '#162421', border: '1px solid #2a3d3a', color: '#fff', padding: '12px', borderRadius: '6px', fontSize: '0.95rem', resize: 'vertical' }}
                    />
                    <span style={{ alignSelf: 'flex-end', fontSize: '0.8rem', color: '#64748b' }}>{tips.length} caractere</span>
                </div>

                {/* Butoane */}
                <div style={{ display: 'flex', gap: '15px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
                    <button
                        type="submit"
                        style={{ backgroundColor: '#00adb5', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                    >
                        Save Changes
                    </button>

                    <button
                        type="button"
                        onClick={handleResetToOriginal}
                        style={{ backgroundColor: 'transparent', color: '#ffcc00', border: '1px solid #ffcc00', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                    >
                        🔄 Reset to Original AI
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate(`/trips/${id}`)}
                        style={{ backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', marginLeft: 'auto' }}
                    >
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}