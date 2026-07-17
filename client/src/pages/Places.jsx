// Cale salvare: client/src/pages/Places.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlaces, createPlace, deletePlace } from '../api/places';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function Places() {
    const navigate = useNavigate();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State pentru formularul de adăugare loc nou
    const [name, setName] = useState('');
    const [notes, setNotes] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Traduceri rapide pentru textele specifice acestei pagini
    const localLabels = {
        ro: {
            title: "Locații Salvate",
            backBtn: "Înapoi la Dashboard",
            formTitle: "✨ Salvează o locație nouă",
            nameLabel: "Nume Locație *",
            namePlaceholder: "Ex: Colosseum, Pizza Bruti...",
            notesLabel: "Notițe / Descriere",
            notesPlaceholder: "Ex: Cel mai bun apus de soare, deschis până la 22:00...",
            saveBtn: "Adaugă Locație",
            savingBtn: "Se salvează...",
            sectionTitle: "🗺️ Toate Locurile",
            emptyTitle: "Nu ai adăugat încă nicio locație favorită!",
            emptySubtitle: "Folosește formularul de mai sus pentru a salva locurile de vizitat sau accesează itinerariile din Dashboard pentru a le asocia pe zile!",
            noDesc: "Fără descriere adăugată.",
            associatedDay: "Asociat zilei",
            viewTrip: "Vezi Trip →",
            deleteTooltip: "Șterge locația",
            confirmDelete: "Sigur doriți să ștergeți această locație salvată?",
            errorLoad: "Nu s-au putut încărca locațiile salvate.",
            errorAdd: "⚠️ Nu s-a putut adăuga locația.",
            errorDelete: "⚠️ Nu s-a putut șterge locația."
        },
        en: {
            title: "Saved Places",
            backBtn: "Back to Dashboard",
            formTitle: "✨ Save a new location",
            nameLabel: "Location Name *",
            namePlaceholder: "e.g. Colosseum, Pizza Bruti...",
            notesLabel: "Notes / Description",
            notesPlaceholder: "e.g. Best sunset spot, open until 10 PM...",
            saveBtn: "Add Place",
            savingBtn: "Saving...",
            sectionTitle: "🗺️ All Places",
            emptyTitle: "You haven't saved any locations yet!",
            emptySubtitle: "Use the form above to save places to visit or access itineraries from the Dashboard to link them to specific days!",
            noDesc: "No description added.",
            associatedDay: "Associated with day",
            viewTrip: "View Trip →",
            deleteTooltip: "Delete location",
            confirmDelete: "Are you sure you want to delete this saved location?",
            errorLoad: "Could not load saved locations.",
            errorAdd: "⚠️ Could not add location.",
            errorDelete: "⚠️ Could not delete location."
        }
    }[lang] || { ro: {} };

    // 1. La mount, încărcăm locurile din baza de date MySQL
    useEffect(() => {
        const loadPlaces = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getPlaces();
                setPlaces(data);
            } catch (err) {
                console.error(err);
                setError(localLabels.errorLoad);
            } finally {
                setLoading(false);
            }
        };

        loadPlaces();
    }, [lang]);

    // 2. Adăugarea unui loc nou fără refresh
    const handleAddPlace = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsSaving(true);
        try {
            const newPlaceData = {
                name: name.trim(),
                notes: notes.trim(),
                tripId: null,
                dayNumber: null
            };

            const savedPlace = await createPlace(newPlaceData);
            setPlaces(prevPlaces => [savedPlace, ...prevPlaces]);

            setName('');
            setNotes('');
        } catch (err) {
            console.error(err);
            alert(localLabels.errorAdd);
        } finally {
            setIsSaving(false);
        }
    };

    // 3. Ștergere cu confirmare direct din listă
    const handleDeletePlace = async (placeId) => {
        const confirmDelete = window.confirm(localLabels.confirmDelete);
        if (!confirmDelete) return;

        try {
            await deletePlace(placeId);
            setPlaces(prevPlaces => prevPlaces.filter(p => p.id !== placeId));
        } catch (err) {
            console.error(err);
            alert(localLabels.errorDelete);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#fff' }}><h2>{t.LABELS?.LOADING || "Loading..."}</h2></div>;
    if (error) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#ff8a80' }}><h2>⚠️ {error}</h2></div>;

    return (
        <div
            className="app-canvas"
            style={{
                paddingTop: '140px',
                paddingBottom: '120px', // Crescut pentru a nu se suprapune cu footerul absolut
                alignItems: 'center',
                justifyContent: 'flex-start',
                position: 'relative',
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <div style={{ textAlign: 'center', marginBottom: '20px', padding: '0 20px', position: 'relative', width: '100%' }}>
                <h1 className="main-travel-title">{localLabels.title}</h1>
                <button
                    onClick={() => navigate('/dashboard')}
                    style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '8px 20px', borderRadius: '30px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', marginTop: '15px', transition: 'all 0.2s' }}
                >
                    {localLabels.backBtn}
                </button>
            </div>

            {/* Formular Adăugare Loc Nou */}
            <form onSubmit={handleAddPlace} className="search-horizontal-bar" style={{ maxWidth: '1000px', width: '90%' }}>
                <div className="search-field-segment" style={{ flex: '1' }}>
                    <label>{localLabels.nameLabel}</label>
                    <input
                        type="text"
                        placeholder={localLabels.namePlaceholder}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <div className="search-field-segment" style={{ flex: '1.5' }}>
                    <label>{localLabels.notesLabel}</label>
                    <input
                        type="text"
                        placeholder={localLabels.notesPlaceholder}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>
                <button
                    type="submit"
                    disabled={isSaving}
                    className="search-submit-btn"
                >
                    {isSaving ? localLabels.savingBtn : localLabels.saveBtn}
                </button>
            </form>

            {/* Listarea Locațiilor Salvate */}
            <div style={{ padding: '0 50px', width: '100%', boxSizing: 'border-box', marginBottom: '15px' }}>
                <h2 style={{ fontSize: '1.4rem', fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.08em', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px', color: '#fff', textTransform: 'uppercase' }}>
                    {localLabels.sectionTitle}
                </h2>
            </div>

            {places.length === 0 ? (
                <div style={{
                    background: 'rgba(21, 24, 26, 0.4)',
                    backdropFilter: 'blur(10px)',
                    border: '1px dashed rgba(255, 255, 255, 0.15)',
                    padding: '40px 20px',
                    borderRadius: '16px',
                    textAlign: 'center',
                    width: '90%',
                    maxWidth: '900px',
                    margin: '20px auto',
                    boxSizing: 'border-box'
                }}>
                    <p style={{ color: '#fff', fontSize: '1.1rem', margin: '0 0 10px 0', fontWeight: 'bold' }}>
                        {localLabels.emptyTitle}
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.95rem', margin: 0, lineHeight: '1.5' }}>
                        {localLabels.emptySubtitle}
                    </p>
                </div>
            ) : (
                <div style={{ padding: '0 50px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px', width: '100%', boxSizing: 'border-box' }}>
                    {places.map((place) => (
                        <div
                            key={place.id}
                            className="form-card"
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                minHeight: '160px'
                            }}
                        >
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#fff', textTransform: 'none', letterSpacing: 'normal', fontFamily: 'inherit' }}>
                                        📍 {place.name}
                                    </h3>
                                    <button
                                        onClick={() => handleDeletePlace(place.id)}
                                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.4rem', padding: 0, lineHeight: 1, marginTop: '-4px' }}
                                        title={localLabels.deleteTooltip}
                                    >
                                        ×
                                    </button>
                                </div>
                                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', margin: '12px 0 0 0', lineHeight: '1.45' }}>
                                    {place.description || place.notes || localLabels.noDesc}
                                </p>
                            </div>

                            {/* Link călătorie asociată */}
                            {(place.trip_id || place.tripId) && (
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px', marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '500' }}>
                                        {localLabels.associatedDay} {place.day_number || 1}
                                    </span>
                                    <button
                                        onClick={() => navigate(`/trips/${place.trip_id || place.tripId}`)}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#00adb5',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                            fontWeight: 'bold',
                                            padding: 0,
                                            textDecoration: 'underline'
                                        }}
                                    >
                                        {localLabels.viewTrip}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* 🌟 Bara Socială FIXED - Aliniată perfect pe marginea monitorului */}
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