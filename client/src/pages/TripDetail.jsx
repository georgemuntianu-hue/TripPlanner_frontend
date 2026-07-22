// Cale salvare: client/src/pages/TripDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getTrip, generateItinerary } from '../api/trips';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';
import DayCard from '../components/DayCard';
import TripMap from '../components/TripMap';
import WeatherWidget from '../components/WeatherWidget';

export default function TripDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const context = useLanguage();
    const lang = context ? context.lang : 'ro';
    const t = TEXTS[lang] || TEXTS.ro;

    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [apiError, setApiError] = useState(null);

    const [savedPlaces, setSavedPlaces] = useState({});

    // Helper pentru stabilirea URL-ului de backend
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

    const loadTripData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');

            const data = await getTrip(id);

            if (!data.days || data.days.length === 0) {
                data.days = [];
            }

            const localStatus = localStorage.getItem(`trip_status_${id}`);
            if (localStatus === 'generated') {
                data.status = 'generated';
            }

            if (data?.destination) {
                localStorage.setItem(`last_destination_${id}`, data.destination);
                localStorage.setItem('last_active_destination', data.destination);
            }

            setTrip(data);

            const response = await fetch(`${API_BASE_URL}/api/places?trip_id=${id}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const dbPlaces = await response.json();

                const placesByDay = {};
                dbPlaces.forEach(p => {
                    const dNum = p.day_number || 1;
                    if (!placesByDay[dNum]) {
                        placesByDay[dNum] = [];
                    }
                    placesByDay[dNum].push({ id: p.id, name: p.name });
                });
                setSavedPlaces(placesByDay);
            }

        } catch (err) {
            console.error("Eroare la loadTripData:", err);
            setError(t.MESSAGES?.LOAD_ERROR || "Eroare la încărcarea datelor.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            loadTripData();
        }
    }, [id, location.key]);

    const handleSavePlace = async (dayNumber, placeName) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/places`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    trip_id: Number(id),
                    day_number: Number(dayNumber),
                    name: placeName.trim(),
                    description: "Loc selectat de utilizator"
                })
            });

            if (response.ok) {
                const newPlace = await response.json();

                setSavedPlaces(prev => ({
                    ...prev,
                    [dayNumber]: [...(prev[dayNumber] || []), { id: newPlace.id, name: placeName.trim() }]
                }));
            } else {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || errData.message || "Eroare la scrierea în baza de date.");
            }
        } catch (err) {
            console.error("❌ Eroare la handleSavePlace:", err);
            alert(`Nu s-a putut salva locația: ${err.message}`);
        }
    };

    const handleDeletePlace = async (dayNumber, placeId, indexInArray) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/places/${placeId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const dayPlaces = [...(savedPlaces[dayNumber] || [])];
                dayPlaces.splice(indexInArray, 1);

                setSavedPlaces({
                    ...savedPlaces,
                    [dayNumber]: dayPlaces
                });
            } else {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || errData.message || "Eroare la ștergerea rândului.");
            }
        } catch (err) {
            console.error("❌ Eroare la handleDeletePlace:", err);
            alert(err.message || t.MESSAGES?.DELETE_PLACE_ERROR || "Eroare la ștergerea locului.");
        }
    };

    const startDateRaw = trip?.start_date || trip?.startDate;
    const endDateRaw = trip?.end_date || trip?.endDate;
    let totalDays = 6;

    if (startDateRaw && endDateRaw) {
        const sDate = new Date(startDateRaw);
        const eDate = new Date(endDateRaw);
        if (!isNaN(sDate) && !isNaN(eDate)) {
            const diffTime = Math.abs(eDate - sDate);
            totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        }
    }

    const handleGenerate = async () => {
        const hasExistingDays = trip && trip.days && trip.days.length > 0;
        const isAlreadyGenerated = trip && trip.status === 'generated';

        if (isAlreadyGenerated || hasExistingDays) {
            const confirmRegenerate = window.confirm(t.MESSAGES?.CONFIRM_REGENERATE || "Doriți să regenerați itinerariul?");
            if (!confirmRegenerate) return;
        }

        setIsGenerating(true);
        setApiError(null);

        try {
            // 🌟 Trimitem un obiect cu parametrul lang către backend
            const resData = await generateItinerary(id, { lang });

            if (resData && resData.warning) {
                setApiError(`Avertisment: ${resData.error_details}`);
            }

            localStorage.setItem(`trip_status_${id}`, 'generated');
            await loadTripData();
        } catch (err) {
            console.error("Eroare generare AI:", err);
            setApiError(err.message || t.MESSAGES?.LOAD_ERROR);
        } finally {
            setIsGenerating(false);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#fff' }}><h2>{t.LABELS?.LOADING || "Se încarcă..."}</h2></div>;
    if (error) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#ff8a80' }}><h2>⚠️ {error}</h2></div>;
    if (!trip) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#fff' }}><h2>{t.MESSAGES?.TRIP_NOT_FOUND || "Călătoria nu a fost găsită."}</h2></div>;

    let parsedPreferences = t.LABELS?.UNSPECIFIED || "Nespecificat";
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

    const displayBudget = trip.budget ? `${trip.budget} EUR` : (t.LABELS?.UNSPECIFIED || "Nespecificat");
    const hasGeneratedDays = trip.status === 'generated' && Array.isArray(trip.days) && trip.days.length > 0;

    return (
        <div
            className="app-canvas"
            style={{
                paddingTop: '140px',
                paddingBottom: '120px',
                alignItems: 'center',
                justify: 'flex-start',
                position: 'relative',
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <div style={{ width: '90%', maxWidth: '1150px', marginBottom: '20px', display: 'flex', justifyContent: 'flex-start' }}>
                <button
                    onClick={() => navigate('/dashboard')}
                    style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '8px 20px', borderRadius: '30px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', transition: 'all 0.2s' }}
                >
                    {t.BUTTONS?.BACK_DASHBOARD || "← Înapoi la Dashboard"}
                </button>
            </div>

            {apiError && (
                <div className="error-banner" style={{ width: '90%', maxWidth: '1150px', backgroundColor: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', color: '#fca5a5', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
                    ⚠️ {apiError}
                </div>
            )}

            {isGenerating && (
                <div className="generating-banner" style={{ width: '90%', maxWidth: '1150px', marginBottom: '20px' }}>
                    {t.MESSAGES?.AI_BANNER || "🤖 Se generează itinerariul cu AI... Vă rugăm să așteptați."}
                </div>
            )}

            {/* CARDUL PRINCIPAL CU DETALII DESPRE TRIP */}
            <div className="form-card" style={{ width: '90%', maxWidth: '1150px', position: 'relative', marginBottom: '30px', boxSizing: 'border-box' }}>
                <div style={{ position: 'absolute', top: '24px', right: '24px' }}>
                    <span style={{
                        background: trip.status === 'generated' ? '#10b981' : '#f59e0b',
                        color: '#fff',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                    }}>
                        {trip.status === 'generated' ? (t.LABELS?.GENERATED || "Generat") : (t.LABELS?.DRAFT || "Schiță")}
                    </span>
                </div>

                <h1 style={{ margin: '0 0 20px 0', fontSize: '2.5rem', fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.05em', color: '#fff' }}>
                    ✈️ {trip.destination}
                </h1>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', color: '#cbd5e1', fontSize: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                    <div>
                        <strong style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '4px', letterSpacing: '0.05em' }}>{t.LABELS?.DATES || "Perioadă"}</strong>
                        {startDateRaw ? `${new Date(startDateRaw).toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-US')} - ${new Date(endDateRaw).toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-US')}` : (t.LABELS?.UNSPECIFIED || "Nespecificat")}
                    </div>
                    <div>
                        <strong style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '4px', letterSpacing: '0.05em' }}>{t.LABELS?.DAYS_COUNT || "Număr Zile"}</strong>
                        {totalDays || 0} {totalDays === 1 ? (t.LABELS?.DAY || "Zi") : (t.LABELS?.DAYS || "Zile")}
                    </div>
                    <div>
                        <strong style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '4px', letterSpacing: '0.05em' }}>{t.LABELS?.BUDGET || "Buget"}</strong>
                        {displayBudget}
                    </div>
                    <div>
                        <strong style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', display: 'block', marginBottom: '4px', letterSpacing: '0.05em' }}>{t.LABELS?.PREFERENCES || "Preferințe"}</strong>
                        <span style={{ wordBreak: 'break-word' }}>{parsedPreferences}</span>
                    </div>
                </div>
            </div>

            {/* WIDGET METEO */}
            {trip && trip.destination && (
                <div style={{ width: '90%', maxWidth: '1150px' }}>
                    <WeatherWidget
                        destination={trip.destination}
                        startDate={startDateRaw}
                        endDate={endDateRaw}
                    />
                </div>
            )}

            {/* HARTA INTERACTIVĂ A CĂLĂTORIEI */}
            {trip && trip.destination && (
                <div style={{ width: '90%', maxWidth: '1150px', marginBottom: '35px' }}>
                    <h3 style={{ margin: '0 0 12px 0', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#fff' }}>
                        📍 {lang === 'ro' ? "Harta Interactivă a Destinației" : "Interactive Map of Destination"}
                    </h3>
                    <TripMap
                        destination={trip.destination}
                        savedPlaces={savedPlaces}
                        days={trip.days}
                    />
                </div>
            )}

            {/* HEADER SECTIUNE ITINERARIU */}
            <div style={{ width: '90%', maxWidth: '1150px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '25px', boxSizing: 'border-box' }}>
                <h3 style={{ margin: 0, fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#fff' }}>
                    🗺️ {t.LABELS?.ITINERARY || "Itinerariu"}
                </h3>

                {hasGeneratedDays && (
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="search-submit-btn"
                        style={{ height: '38px', padding: '0 24px', fontSize: '0.8rem', borderRadius: '4px' }}
                    >
                        {isGenerating ? (t.BUTTONS?.GENERATING || "Se generează...") : (t.BUTTONS?.REGENERATE_ITINERARY || "Regenerează Itinerariu")}
                    </button>
                )}
            </div>

            {/* ZILELE ITINERARIULUI */}
            {hasGeneratedDays ? (
                <div style={{
                    padding: '0 5%',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                    gap: '30px',
                    width: '100%',
                    boxSizing: 'border-box'
                }}>
                    {trip.days.map((day, idx) => (
                        <DayCard
                            key={day.id || idx}
                            day={day}
                            index={idx}
                            tripId={id}
                            onSavePlace={handleSavePlace}
                            savedPlaces={savedPlaces[day.dayNumber || day.day_number || idx + 1] || []}
                            onDeletePlace={handleDeletePlace}
                        />
                    ))}
                </div>
            ) : (
                <div style={{
                    background: 'rgba(21, 24, 26, 0.4)',
                    backdropFilter: 'blur(10px)',
                    border: '1px dashed rgba(255, 255, 255, 0.15)',
                    padding: '50px 24px',
                    borderRadius: '16px',
                    textAlign: 'center',
                    width: '90%',
                    maxWidth: '800px',
                    margin: '10px auto',
                    boxSizing: 'border-box'
                }}>
                    <p style={{ color: '#cbd5e1', fontSize: '1.05rem', margin: '0 0 24px 0', lineHeight: '1.5' }}>
                        {t.LABELS?.NOT_GENERATED || "Itinerariul nu a fost generat încă."}
                    </p>
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="search-submit-btn"
                        style={{ height: '46px', padding: '0 32px', fontSize: '0.85rem' }}
                    >
                        {isGenerating ? (t.BUTTONS?.GENERATING || "Se generează...") : (t.BUTTONS?.GENERATE_ITINERARY || "Generează Itinerariu")}
                    </button>
                </div>
            )}

            {/* BARA SOCIALĂ FIXATĂ */}
            <div
                className="side-social-bar"
                style={{
                    position: 'fixed',
                    right: '0px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 999999,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '25px',
                    alignItems: 'center',
                    padding: '30px 12px',
                    background: 'rgba(21, 28, 32, 0.95)',
                    borderTopLeftRadius: '16px',
                    borderBottomLeftRadius: '16px',
                    width: '45px',
                    boxSizing: 'border-box',
                    boxShadow: '-4px 0 15px rgba(0,0,0,0.3)'
                }}
            >
                <a href="https://facebook.com" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem' }}>𝕗</a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem' }}>📷</a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem' }}>🐦</a>
            </div>
        </div>
    );
}