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
    const [tripImages, setTripImages] = useState({});

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return dateString.split('T')[0];
    };

    // 🌟 CĂUTARE AUTOMATĂ DUBLĂ (RO + EN) CU FALLBACK HD GARANTAT
    const fetchLocationImage = async (destinationName, tripId) => {
        if (!destinationName) return;

        const cleanName = destinationName.trim();

        const translations = {
            'roma': 'Rome',
            'londra': 'London',
            'japonia': 'Japan',
            'franta': 'France',
            'italia': 'Italy',
            'spania': 'Spain',
            'grecia': 'Greece'
        };

        const queryEn = translations[cleanName.toLowerCase()] || cleanName;

        try {
            // 1. Wikipedia EN
            let wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(queryEn)}`;
            let response = await fetch(wikiUrl);

            if (response.ok) {
                const data = await response.json();
                if (data.originalimage && data.originalimage.source) {
                    setTripImages(prev => ({ ...prev, [tripId]: data.originalimage.source }));
                    return;
                } else if (data.thumbnail && data.thumbnail.source) {
                    setTripImages(prev => ({ ...prev, [tripId]: data.thumbnail.source }));
                    return;
                }
            }

            // 2. Wikipedia RO
            wikiUrl = `https://ro.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanName)}`;
            response = await fetch(wikiUrl);

            if (response.ok) {
                const data = await response.json();
                if (data.originalimage && data.originalimage.source) {
                    setTripImages(prev => ({ ...prev, [tripId]: data.originalimage.source }));
                    return;
                }
            }
        } catch (e) {
            console.warn("Wikipedia fetch failed, fallback to static image...");
        }

        const fallbackHdUrl = `https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop`;
        setTripImages(prev => ({ ...prev, [tripId]: fallbackHdUrl }));
    };

    // Statistica
    const totalTrips = trips.length;

    const totalDays = trips.reduce((sum, trip) => {
        if (trip.days && Array.isArray(trip.days) && trip.days.length > 0) {
            return sum + trip.days.length;
        }
        if (trip.start_date && trip.end_date) {
            const start = new Date(trip.start_date);
            const end = new Date(trip.end_date);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                const diffTime = Math.abs(end - start);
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
                const validTrips = Array.isArray(data) ? data : [];
                setTrips(validTrips);

                validTrips.forEach(trip => {
                    const tripId = trip._id || trip.id;
                    if (trip.destination) {
                        fetchLocationImage(trip.destination, tripId);
                    }
                });
            } catch (err) {
                console.error("Eroare la încărcarea călătoriilor:", err);
            } finally {
                setLoading(false);
            }
        };
        loadDashboardData();
    }, []);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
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

    if (loading) return <div style={{ padding: '60px 20px', textAlign: 'center', color: '#fff' }}><h2>{t.LABELS?.LOADING || "Se încarcă..."}</h2></div>;

    return (
        <div className="app-canvas" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', boxSizing: 'border-box', paddingBottom: '90px' }}>

            <style>{`
                /* 📱 REGULI PENTRU REGLAREA TITLULUI PE DESKTOP SI MOBIL */
                .responsive-dashboard-title {
                    font-size: 3.5rem !important;
                    font-weight: 900 !important;
                    color: #ffffff !important;
                    letter-spacing: 2px !important;
                    text-shadow: 0 3px 10px rgba(0, 0, 0, 0.75) !important;
                    margin: 0 !important;
                    line-height: 1.1 !important;
                }

                .dashboard-stats-bar {
                    background: #ffffff;
                    border-radius: 16px;
                    padding: 15px 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 15px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.3);
                    width: calc(100% - 32px);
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

                .destination-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 25px;
                    width: 100%;
                    max-width: 1050px;
                    margin: 0 auto;
                    padding: 0 16px;
                    box-sizing: border-box;
                }

                .dest-card {
                    background: #ffffff;
                    border-radius: 24px;
                    overflow: hidden;
                    box-shadow: 0 10px 20px rgba(0,0,0,0.2);
                    cursor: pointer;
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                }

                .dest-card:hover {
                    transform: translateY(-6px);
                    box-shadow: 0 15px 30px rgba(0,0,0,0.35);
                }

                .dest-card-img-container {
                    width: 100%;
                    height: 220px;
                    background: #1e293b;
                    overflow: hidden;
                }

                .dest-card-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.3s ease;
                }

                .dest-card:hover .dest-card-img {
                    transform: scale(1.05);
                }

                .dest-card-banner {
                    background: #00adb5;
                    color: #ffffff;
                    padding: 14px 18px;
                    text-align: center;
                    font-weight: 800;
                    font-size: 1.15rem;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .dest-card-delete {
                    background: rgba(239, 68, 68, 0.85);
                    color: #fff;
                    border: none;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.9rem;
                    transition: background 0.2s;
                }

                .dest-card-delete:hover {
                    background: #ef4444;
                }

                @media (max-width: 768px) {
                    .responsive-dashboard-title {
                        font-size: 1.8rem !important; /* 👈 Dimensiune mică pe mobil */
                        letter-spacing: 1px !important;
                    }

                    .dashboard-subtitle-badge {
                        font-size: 0.85rem !important;
                        padding: 4px 12px !important;
                    }

                    .dashboard-stats-bar {
                        flex-direction: column;
                        padding: 15px;
                        gap: 15px;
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
                    }

                    .side-social-bar {
                        display: none !important;
                    }
                }
            `}</style>

            {/* 🌟 TITLU PRINCIPAL COMPACT PE MOBIL */}
            <div style={{
                textAlign: 'center',
                marginBottom: '20px',
                padding: '0 16px',
                marginTop: '15px'
            }}>
                <h1 className="responsive-dashboard-title">
                    TRAVEL
                </h1>
                <p className="dashboard-subtitle-badge" style={{
                    color: '#ffffff',
                    fontWeight: '700',
                    fontSize: '1rem',
                    margin: '6px 0 0 0',
                    textShadow: '0 2px 8px rgba(0, 0, 0, 0.8)',
                    background: 'rgba(15, 23, 42, 0.55)',
                    padding: '4px 16px',
                    borderRadius: '20px',
                    backdropFilter: 'blur(4px)',
                    display: 'inline-block'
                }}>
                    {lang === 'ro' ? "Descoperă destinații noi." : "Discover new destinations."}
                </p>
            </div>

            {/* BARA RESPONSIVĂ DE STATISTICI & ACȚIUNI */}
            <div className="dashboard-stats-bar">
                {/* Statistici */}
                <div className="stats-grid-mobile" style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
                    <div className="stats-segment" onClick={() => navigate('/trips/create')} style={{ cursor: 'pointer' }}>
                        <span className="stats-label">{lang === 'ro' ? "Planifică" : "Plan"}</span>
                        <div className="stats-btn-add">➕ {lang === 'ro' ? "Adaugă Călătorie" : "Add Trip"}</div>
                    </div>

                    <div className="stats-segment">
                        <span className="stats-label">{lang === 'ro' ? "Total Călătorii" : "Total Trips"}</span>
                        <div className="stats-value">{totalTrips}</div>
                    </div>

                    <div className="stats-segment">
                        <span className="stats-label">{lang === 'ro' ? "Locații Unice" : "Unique Locations"}</span>
                        <div className="stats-value">{uniqueLocations}</div>
                    </div>

                    <div className="stats-segment">
                        <span className="stats-label">{lang === 'ro' ? "Total Zile" : "Total Days"}</span>
                        <div className="stats-value">{totalDays}</div>
                    </div>
                </div>

                <button className="stats-places-btn" onClick={() => navigate('/places')}>
                    📍 {lang === 'ro' ? "LOCURI" : "PLACES"}
                </button>
            </div>

            {/* SECTIUNEA DESTINAȚII TALE SALVATE */}
            <div style={{ textAlign: 'center', margin: '20px auto 25px auto', padding: '0 16px', maxWidth: '800px' }}>
                <h2 style={{
                    color: '#ffffff',
                    fontSize: '1.6rem',
                    fontWeight: '800',
                    margin: '0 0 8px 0',
                    textShadow: '0 3px 10px rgba(0, 0, 0, 0.85)'
                }}>
                    {lang === 'ro' ? "Destinațiile Tale Salvate" : "Your Saved Destinations"}
                </h2>
                <p style={{
                    color: '#f8fafc',
                    fontSize: '0.88rem',
                    fontWeight: '600',
                    margin: 0,
                    textShadow: '0 2px 6px rgba(0, 0, 0, 0.8)',
                    background: 'rgba(15, 23, 42, 0.55)',
                    padding: '4px 16px',
                    borderRadius: '20px',
                    backdropFilter: 'blur(4px)',
                    display: 'inline-block'
                }}>
                    {lang === 'ro' ? "Apasă pe o destinație pentru a vedea itinerariul" : "Click on a destination to view the itinerary"}
                </p>
            </div>

            {trips.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    padding: '40px 20px',
                    borderRadius: '20px',
                    margin: '0 16px',
                    maxWidth: '550px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
                }}>
                    <p style={{ color: '#ffffff', fontSize: '1.1rem', fontWeight: '600', marginBottom: '20px' }}>
                        {lang === 'ro' ? "Nu ai nicio călătorie salvată încă." : "You have no saved trips yet."}
                    </p>
                    <button className="stats-places-btn" onClick={() => navigate('/trips/create')}>
                        ➕ {lang === 'ro' ? "Creează prima ta călătorie" : "Create your first trip"}
                    </button>
                </div>
            ) : (
                <div className="destination-grid">
                    {trips.map((trip) => {
                        const tripId = trip._id || trip.id;
                        const imageUrl = tripImages[tripId] || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop";

                        return (
                            <div key={tripId} className="dest-card" onClick={() => navigate(`/trips/${tripId}`)}>
                                <div className="dest-card-img-container">
                                    <img
                                        src={imageUrl}
                                        alt={trip.destination}
                                        className="dest-card-img"
                                        loading="lazy"
                                        onError={(e) => {
                                            e.target.src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=800&auto=format&fit=crop";
                                        }}
                                    />
                                </div>
                                <div className="dest-card-banner">
                                    <span>✈️ {trip.destination}</span>
                                    <button className="dest-card-delete" title="Șterge" onClick={(e) => handleDelete(e, tripId)}>
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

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