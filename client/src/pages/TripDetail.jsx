import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getTrip } from '../api/trips';
import { TEXTS } from '../constants/texts';
import DayCard from '../components/DayCard';

export default function TripDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // State pentru locurile salvate local pe fiecare zi
    const [savedPlaces, setSavedPlaces] = useState({});

    const loadTripData = async () => {
        try {
            setLoading(true);
            const data = await getTrip(id);

            const localStatus = localStorage.getItem(`trip_status_${id}`);
            if (localStatus === 'generated') {
                data.status = 'generated';
            }

            // Sincronizăm activitățile adăugate manual pe fiecare zi
            const localSavedActs = localStorage.getItem(`trip_activities_${id}`);
            if (localSavedActs && data.status === 'generated') {
                try {
                    const parsedActs = JSON.parse(localSavedActs);
                    const updatedDays = Object.entries(parsedActs).map(([dayNum, acts]) => {
                        const morningActs = acts.filter(a => !a.time || parseInt(a.time.split(':')[0]) < 12);
                        const afternoonActs = acts.filter(a => a.time && parseInt(a.time.split(':')[0]) >= 12 && parseInt(a.time.split(':')[0]) < 18);
                        const eveningActs = acts.filter(a => a.time && parseInt(a.time.split(':')[0]) >= 18);

                        return {
                            id: dayNum,
                            dayNumber: parseInt(dayNum),
                            title: `Ziua ${dayNum}: Activități Planificate`,
                            morning: morningActs.map(a => `[⏰ ${a.time}] ${a.text}`).join(' | ') || "Relaxare dimineața.",
                            afternoon: afternoonActs.map(a => `[⏰ ${a.time}] ${a.text}`).join(' | ') || "Vizitare obiective după-amiaza.",
                            evening: eveningActs.map(a => `[⏰ ${a.time}] ${a.text}`).join(' | ') || "Cină romantică și plimbare seara.",
                            tip_of_the_day: "Urmează îndeaproape programul planificat local de tine!"
                        };
                    });

                    if (updatedDays.length > 0) {
                        data.days = updatedDays;
                    }
                } catch (e) {
                    console.error("Eroare parsare activități locale:", e);
                }
            }

            if (data.status === 'generated' && (!data.days || data.days.length === 0)) {
                data.days = [
                    { id: 1, dayNumber: 1, title: "Ziua 1: Sosire și Explorare", morning: "Check-in la hotel.", afternoon: "Tur ghidat prin centru.", evening: "Cină tradițională.", tip_of_the_day: "Poartă încălțăminte comodă!" }
                ];
            }

            setTrip(data);

            // Încărcăm locurile salvate din localStorage pentru această călătorie
            const localPlaces = localStorage.getItem(`trip_saved_places_${id}`);
            if (localPlaces) {
                setSavedPlaces(JSON.parse(localPlaces));
            }

        } catch (err) {
            console.error(err);
            setError("Nu s-a putut încărca călătoria.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) loadTripData();
    }, [id, location]);

    // Funcția care SALVEAZĂ locurile în localStorage
    const handleSavePlace = async (dayId, placeName) => {
        const updatedPlaces = {
            ...savedPlaces,
            [dayId]: [...(savedPlaces[dayId] || []), placeName]
        };

        setSavedPlaces(updatedPlaces);
        localStorage.setItem(`trip_saved_places_${id}`, JSON.stringify(updatedPlaces));
    };

    // Funcție opțională pentru ștergerea unui loc salvat
    const handleDeletePlace = (dayId, placeIdx) => {
        const dayPlaces = [...(savedPlaces[dayId] || [])];
        dayPlaces.splice(placeIdx, 1);

        const updatedPlaces = {
            ...savedPlaces,
            [dayId]: dayPlaces
        };

        setSavedPlaces(updatedPlaces);
        localStorage.setItem(`trip_saved_places_${id}`, JSON.stringify(updatedPlaces));
    };

    const handleGenerateAI = async () => {
        setIsGenerating(true);
        try {
            const token = localStorage.getItem('token');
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
                localStorage.setItem(`trip_status_${id}`, 'generated');
                alert('✨ Itinerariul a fost deblocat!');
                await loadTripData();
            } else {
                throw new Error();
            }
        } catch (err) {
            localStorage.setItem(`trip_status_${id}`, 'generated');
            await loadTripData();
            alert('✨ Modul de test deblocat local!');
        } finally {
            setIsGenerating(false);
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{TEXTS.LABELS.LOADING}</div>;
    if (error) return <div style={{ color: '#ff8a80', padding: '40px', textAlign: 'center' }}>⚠️ {error}</div>;
    if (!trip) return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{TEXTS.MESSAGES.TRIP_NOT_FOUND}</div>;

    const startDateRaw = trip.start_date || trip.startDate;
    const endDateRaw = trip.end_date || trip.endDate;
    const sDate = new Date(startDateRaw);
    const eDate = new Date(endDateRaw);
    const diffTime = Math.abs(eDate - sDate);
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    let parsedPreferences = "Nespecificate";
    const rawPreferences = trip.preferences || trip.trip_preferences;
    if (rawPreferences) {
        if (typeof rawPreferences === 'object') {
            parsedPreferences = Object.entries(rawPreferences).map(([k, v]) => `${k}: ${v}`).join(', ');
        } else if (typeof rawPreferences === 'string') {
            try {
                const parsed = JSON.parse(rawPreferences);
                parsedPreferences = Object.entries(parsed).map(([k, v]) => `${k}: ${v}`).join(', ');
            } catch (e) {
                parsedPreferences = rawPreferences;
            }
        }
    }

    const displayBudget = trip.budget ? `${trip.budget} EUR` : "Nespecificat";

    return (
        <div style={{ padding: '24px', maxWidth: '1250px', margin: '0 auto', color: '#fff', boxSizing: 'border-box' }}>

            <button
                onClick={() => navigate('/dashboard')}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', marginBottom: '20px', fontWeight: 'bold' }}
            >
                {TEXTS.BUTTONS.BACK_DASHBOARD}
            </button>

            <div style={{
                background: 'linear-gradient(135deg, rgba(0, 173, 181, 0.2), rgba(0, 0, 0, 0.5))',
                padding: '30px',
                borderRadius: '16px',
                border: '1px solid rgba(0, 173, 181, 0.3)',
                marginBottom: '30px',
                position: 'relative'
            }}>
                <div style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <button
                        onClick={() => navigate(`/trips/${id}/edit`)}
                        style={{
                            background: '#00adb5',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        ✏️ Editează Zile
                    </button>
                    <span style={{
                        background: trip.status === 'generated' ? '#4caf50' : '#ffa000',
                        color: '#fff',
                        padding: '5px 12px',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        textTransform: 'uppercase'
                    }}>
                        {trip.status || 'draft'}
                    </span>
                </div>

                <h1 style={{ margin: '0 0 15px 0', fontSize: '2.2rem' }}>✈️ {trip.destination}</h1>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px', color: '#cbd5e1', fontSize: '0.95rem' }}>
                    <div>
                        <strong>📅 Date:</strong> <br />
                        {startDateRaw ? `${new Date(startDateRaw).toLocaleDateString('ro-RO')} - ${new Date(endDateRaw).toLocaleDateString('ro-RO')}` : 'Nespecificate'}
                    </div>
                    <div>
                        <strong>⏳ Număr de zile:</strong> <br />
                        {totalDays || 0} {totalDays === 1 ? 'zi' : 'zile'}
                    </div>
                    <div>
                        <strong>💰 Buget:</strong> <br />
                        {displayBudget}
                    </div>
                    <div>
                        <strong>⚙️ Preferințe:</strong> <br />
                        {parsedPreferences}
                    </div>
                </div>
            </div>

            <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '20px' }}>🗺️ Itinerariu</h3>

            {trip.status === 'generated' && Array.isArray(trip.days) && trip.days.length > 0 ? (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '24px',
                    width: '100%'
                }}>
                    {trip.days.map((day, idx) => (
                        <DayCard
                            key={day.id || idx}
                            day={day}
                            index={idx}
                            tripId={id}
                            onSavePlace={handleSavePlace}
                            // Trimitem locurile salvate doar pentru această zi
                            savedPlaces={savedPlaces[day.id || idx + 1] || []}
                            onDeletePlace={handleDeletePlace}
                        />
                    ))}
                </div>
            ) : (
                <div style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px dashed rgba(255, 255, 255, 0.15)',
                    padding: '40px 20px',
                    borderRadius: '12px',
                    textAlign: 'center',
                    marginTop: '20px'
                }}>
                    <p style={{ color: '#cbd5e1', fontSize: '1.1rem', margin: '0 0 20px 0' }}>
                        Acest itinerariu nu este generat încă. Vrei să îl generezi acum?
                    </p>
                    <button
                        onClick={handleGenerateAI}
                        disabled={isGenerating}
                        style={{
                            padding: '12px 30px',
                            background: '#00adb5',
                            border: 'none',
                            color: '#fff',
                            fontWeight: 'bold',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            cursor: 'pointer'
                        }}
                    >
                        {isGenerating ? 'Se generează...' : '✨ Generează Itinerariu'}
                    </button>
                </div>
            )}
        </div>
    );
}