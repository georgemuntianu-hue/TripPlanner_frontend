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

    const totalTrips = trips.length;
    const totalDays = trips.reduce((sum, trip) => {
        if (trip.days && Array.isArray(trip.days)) return sum + trip.days.length;
        return sum + 1;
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
        if (window.confirm(t.MESSAGES?.CONFIRM_DELETE || "Sigur doriți să ștergeți?")) {
            try {
                await deleteTrip(id);
                setTrips(prev => prev.filter(trip => trip._id !== id && trip.id !== id));
            } catch (err) {
                alert(t.MESSAGES?.ERROR_DELETE_TRIP || "Eroare.");
            }
        }
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#fff' }}><h2>{t.LABELS?.LOADING || "Loading..."}</h2></div>;

    return (
        <div className="app-canvas" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

            <div style={{ textAlign: 'center', marginBottom: '30px', padding: '0 20px', marginTop: '40px' }}>
                <h1 className="main-travel-title">TRAVEL</h1>
                <p className="main-travel-subtitle">{lang === 'ro' ? "Descoperă destinații noi." : "Discover new destinations."}</p>
            </div>

            <div className="search-horizontal-bar">
                <div className="search-field-segment" onClick={() => navigate('/trips/create')} style={{ cursor: 'pointer' }}>
                    <label>Planifică</label>
                    <div style={{ color: '#00adb5', fontWeight: 'bold' }}>➕ {lang === 'ro' ? "Adaugă Călătorie" : "Add Trip"}</div>
                </div>
                <div className="search-field-segment"><label>Total Călătorii</label><div style={{ fontWeight: '800' }}>{totalTrips}</div></div>
                <div className="search-field-segment"><label>Locații Unice</label><div style={{ fontWeight: '800' }}>{uniqueLocations}</div></div>
                <div className="search-field-segment"><label>Total Zile</label><div style={{ fontWeight: '800' }}>{totalDays}</div></div>
                <button className="search-submit-btn" onClick={() => navigate('/places')}>LOCURI</button>
            </div>

            <div style={{ padding: '0 50px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px', flex: 1 }}>
                {trips.map((trip) => {
                    const tripId = trip._id || trip.id;
                    return (
                        <div key={tripId} className="form-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <h3 style={{ color: '#fff' }}>✈️ {trip.destination}</h3>
                                <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>📅 {formatDate(trip.start_date)} — {formatDate(trip.end_date)}</p>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button onClick={() => navigate(`/trips/${tripId}`)} style={{ flex: 2, background: '#00adb5', color: '#fff', border: 'none', padding: '10px' }}>DETALII</button>
                                <button onClick={() => handleDelete(tripId)} style={{ flex: 1, background: '#ef4444', color: '#fff', border: 'none', padding: '10px' }}>🗑️</button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* 🌟 REPARATĂ: Acum stă fixată corect în dreapta ecranului pe Dashboard */}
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