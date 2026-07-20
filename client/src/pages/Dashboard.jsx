// Cale salvare: client/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTrips, deleteTrip } from '../api/trips';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Dashboard() {
    const navigate = useNavigate();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return dateString.split('T')[0];
    };

    // Algoritmul inteligent de calcul pentru statistici
    const totalTrips = trips.length;

    // 🌟 REPARAT: Calcul matematic exact al zilelor bazat pe intervalul start_date - end_date
    const totalDays = trips.reduce((sum, trip) => {
        // 1. Dacă backend-ul trimite deja un array valid de zile, le adunăm pe cele existente
        if (trip.days && Array.isArray(trip.days) && trip.days.length > 0) {
            return sum + trip.days.length;
        }

        // 2. Altfel, calculăm exact diferența dintre data de început și data de sfârșit
        if (trip.start_date && trip.end_date) {
            const start = new Date(trip.start_date);
            const end = new Date(trip.end_date);

            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                const diffTime = Math.abs(end - start);
                // Calculăm numărul de zile și adăugăm +1 pentru a include și ziua de început
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                return sum + diffDays;
            }
        }

        return sum;
    }, 0);

    const uniqueLocations = new Set(trips.map(t => t.destination?.trim().toLowerCase())).size;

    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                setLoading(true);
                const data = await getTrips();
                setTrips(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Eroare la încărcarea călătoriilor:", err);
            } finally {
                setLoading(false);
            }
        };
        loadDashboardData();
    }, []);

    const handleDelete = async (id) => {
        if (!id) return;

        const confirmMsg = t.MESSAGES?.CONFIRM_DELETE || (lang === 'ro' ? "Sigur doriți să ștergeți?" : "Are you sure you want to delete?");

        if (window.confirm(confirmMsg)) {
            try {
                await deleteTrip(id);
                setTrips(prev => prev.filter(trip => {
                    const currentTripId = (trip._id || trip.id)?.toString();
                    return currentTripId !== id.toString();
                }));
            } catch (err) {
                console.error("Eroare la ștergerea călătoriei:", err);
                alert(t.MESSAGES?.ERROR_DELETE_TRIP || (lang === 'ro' ? "Eroare la ștergere." : "Error deleting trip."));
            }
        }
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#fff' }}><h2>{t.LABELS?.LOADING || "Loading..."}</h2></div>;

    return (
        <div className="app-canvas" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', boxSizing: 'border-box' }}>

            {/* Titlu Pagină */}
            <div style={{ textAlign: 'center', marginBottom: '30px', padding: '0 20px', marginTop: '40px' }}>
                <h1 className="main-travel-title">TRAVEL</h1>
                <p className="main-travel-subtitle">{lang === 'ro' ? "Descoperă destinații noi." : "Discover new destinations."}</p>
            </div>

            {/* 🌟 BARA RESPONSIVĂ DE STATISTICI & ACȚIUNI */}
            <div className="dashboard-stats-bar">
                <style>{`
                    .dashboard-stats-bar {
                        background: #ffffff;
                        border-radius: 16px;
                        padding: 15px 20px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 15px;
                        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                        width: 90%;
                        max-width: 1050px;
                        margin: 0 auto 30px auto;
                        box-sizing: border-box;
                    }

                    .stats-segment {
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                        text-align: center;
                        flex: 1;
                        border-right: 1px solid #e2e8f0;
                        padding: 0 5px;
                    }

                    .stats-segment:last-of-type {
                        border-right: none;
                    }

                    .stats-label {
                        font-size: 0.7rem;
                        font-weight: 700;
                        color: #64748b;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                    }

                    .stats-value {
                        font-weight: 800;
                        color: #1e293b;
                        font-size: 1.2rem;
                    }

                    .stats-btn-add {
                        color: #00adb5;
                        font-weight: bold;
                        font-size: 0.95rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                    }

                    .stats-btn-add:hover {
                        transform: scale(1.05);
                    }

                    .stats-places-btn {
                        background: #00adb5;
                        color: #ffffff;
                        border: none;
                        padding: 10px 20px;
                        font-size: 0.85rem;
                        font-weight: 700;
                        border-radius: 8px;
                        cursor: pointer;
                        text-transform: uppercase;
                        letter-spacing: 0.03em;
                        transition: all 0.2s;
                        white-space: nowrap;
                    }

                    /* 📱 OPTIMIZARE MOBIL (< 768px) */
                    @media (max-width: 768px) {
                        .dashboard-stats-bar {
                            flex-direction: column;
                            padding: 15px;
                            gap: 15px;
                            background: rgba(255, 255, 255, 0.95);
                            backdrop-filter: blur(10px);
                        }

                        .stats-grid-mobile {
                            display: grid !important;
                            grid-template-columns: 1fr 1fr;
                            gap: 12px;
                            width: 100%;
                        }

                        .stats-segment {
                            border-right: none !important;
                            background: #f8fafc;
                            padding: 10px;
                            border-radius: 10px;
                            border: 1px solid #e2e8f0;
                        }

                        .stats-places-btn {
                            width: 100%;
                            height: 44px;
                            font-size: 0.95rem;
                        }
                    }
                `}</style>

                {/* Container Statistici (pe mobil devine Grid 2x2) */}
                <div className="stats-grid-mobile" style={{ display: 'flex', flex: 1, alignItems: 'center' }}>

                    {/* Adaugă Călătorie */}
                    <div className="stats-segment" onClick={() => navigate('/trips/create')} style={{ cursor: 'pointer' }}>
                        <span className="stats-label">{lang === 'ro' ? "Planifică" : "Plan"}</span>
                        <div className="stats-btn-add">➕ {lang === 'ro' ? "Adaugă Călătorie" : "Add Trip"}</div>
                    </div>

                    {/* Total Călătorii */}
                    <div className="stats-segment">
                        <span className="stats-label">{lang === 'ro' ? "Total Călătorii" : "Total Trips"}</span>
                        <div className="stats-value">{totalTrips}</div>
                    </div>

                    {/* Locații Unice */}
                    <div className="stats-segment">
                        <span className="stats-label">{lang === 'ro' ? "Locații Unice" : "Unique Locations"}</span>
                        <div className="stats-value">{uniqueLocations}</div>
                    </div>

                    {/* Total Zile */}
                    <div className="stats-segment">
                        <span className="stats-label">{lang === 'ro' ? "Total Zile" : "Total Days"}</span>
                        <div className="stats-value">{totalDays}</div>
                    </div>
                </div>

                {/* Buton LOCURI */}
                <button className="stats-places-btn" onClick={() => navigate('/places')}>
                    📍 {lang === 'ro' ? "LOCURI" : "PLACES"}
                </button>
            </div>

            {/* Grid Carduri Călătorii */}
            <div style={{ padding: '0 5%', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                {trips.map((trip) => {
                    const tripId = trip._id || trip.id;

                    const isGenerated = trip.status === 'generated';
                    const statusLabel = isGenerated ? (lang === 'ro' ? 'Generat' : 'Generated') : (lang === 'ro' ? 'Schiță' : 'Draft');
                    const statusColor = isGenerated ? '#10b981' : '#f59e0b';

                    return (
                        <div key={tripId} className="form-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <h3 style={{ color: '#fff', margin: '0 0 8px 0', wordBreak: 'break-word' }}>✈️ {trip.destination}</h3>
                                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0 0 10px 0' }}>
                                    📅 {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
                                </p>

                                <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', background: `${statusColor}20`, color: statusColor, border: `1px solid ${statusColor}40`, marginBottom: '10px' }}>
                                    ● {statusLabel}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                <button onClick={() => navigate(`/trips/${tripId}`)} style={{ flex: 3, background: '#00adb5', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', fontWeight: 'bold', borderRadius: '6px' }}>
                                    {lang === 'ro' ? "DETALII" : "DETAILS"}
                                </button>
                                <button onClick={() => handleDelete(tripId)} style={{ flex: 1, background: '#ef4444', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', borderRadius: '6px', fontSize: '1.1rem' }}>
                                    🗑️
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Bara Social Media Fixată */}
            <div
                className="side-social-bar"
                style={{
                    position: 'fixed',
                    right: '0px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 999999
                }}
            >
                <a href="https://facebook.com" target="_blank" rel="noreferrer">𝕗</a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer">📷</a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer">🐦</a>
            </div>

        </div>
    );
}