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
    const [placeImages, setPlaceImages] = useState({});

    // State pentru formularul de adăugare loc nou
    const [name, setName] = useState('');
    const [notes, setNotes] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const localLabels = {
        ro: {
            title: "Locații Salvate",
            backBtn: "Înapoi la Dashboard",
            formTitle: "✨ Salvează o locație nouă",
            nameLabel: "Nume Locație *",
            namePlaceholder: "Ex: Casa de Cultura Suceava, Cetatea de Scaun...",
            notesLabel: "Notițe / Descriere",
            notesPlaceholder: "Ex: Cel mai bun apus de soare, deschis până la 22:00...",
            saveBtn: "Adaugă Locație",
            savingBtn: "Se salvează...",
            sectionTitle: "🗺️ Toate Locurile",
            emptyTitle: "Nu ai adăugat încă nicio locație favorită!",
            emptySubtitle: "Folosește formularul de mai sus pentru a salva locurile de vizitat sau accesează itinerariile din Dashboard pentru a le asocia pe zile!",
            noDesc: "Fără descriere adăugată.",
            associatedDay: "Ziua",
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
            namePlaceholder: "e.g. Suceava Cultural Center, Colosseum...",
            notesLabel: "Notes / Description",
            notesPlaceholder: "e.g. Best sunset spot, open until 10 PM...",
            saveBtn: "Add Place",
            savingBtn: "Saving...",
            sectionTitle: "🗺️ All Places",
            emptyTitle: "You haven't saved any locations yet!",
            emptySubtitle: "Use the form above to save places to visit or access itineraries from the Dashboard to link them to specific days!",
            noDesc: "No description added.",
            associatedDay: "Day",
            viewTrip: "View Trip →",
            deleteTooltip: "Delete location",
            confirmDelete: "Are you sure you want to delete this saved location?",
            errorLoad: "Could not load saved locations.",
            errorAdd: "⚠️ Could not add location.",
            errorDelete: "⚠️ Could not delete location."
        }
    }[lang] || { ro: {} };

    // 🌟 CĂUTARE AVANSATĂ PE WIKIPEDIA DUPĂ OBIECTIVUL SPECIFIC
    const fetchSpecificPlaceImage = async (placeName, placeId) => {
        if (!placeName) return;
        const query = placeName.trim();

        try {
            // Pasul 1: Căutăm titlul paginii pe Wikipedia Romana si Engleza folosind API-ul de Search
            const searchUrl = `https://ro.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
            const searchRes = await fetch(searchUrl);
            const searchData = await searchRes.json();

            let pageTitle = query;
            if (searchData.query && searchData.query.search && searchData.query.search.length > 0) {
                // Luăm primul rezultat cel mai relevant de pe Wikipedia
                pageTitle = searchData.query.search[0].title;
            }

            // Pasul 2: Preluăm imaginea oficială a obiectivului pe baza titlului găsit
            const wikiSummaryUrl = `https://ro.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
            let summaryRes = await fetch(wikiSummaryUrl);

            // Dacă nu e pe ro.wikipedia, încercăm pe en.wikipedia
            if (!summaryRes.ok) {
                const enSummaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
                summaryRes = await fetch(enSummaryUrl);
            }

            if (summaryRes.ok) {
                const data = await summaryRes.json();
                if (data.originalimage && data.originalimage.source) {
                    setPlaceImages(prev => ({ ...prev, [placeId]: data.originalimage.source }));
                    return;
                } else if (data.thumbnail && data.thumbnail.source) {
                    setPlaceImages(prev => ({ ...prev, [placeId]: data.thumbnail.source }));
                    return;
                }
            }
        } catch (e) {
            console.warn("Căutarea Wikipedia pentru obiectiv a eșuat:", e);
        }

        // Fallback dinamic exact cu numele obiectivului dacă Wikipedia nu are poză
        const fallbackUrl = `https://loremflickr.com/600/400/${encodeURIComponent(query)}/all`;
        setPlaceImages(prev => ({ ...prev, [placeId]: fallbackUrl }));
    };

    // Load la montarea componentei
    useEffect(() => {
        const loadPlaces = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getPlaces();
                const validPlaces = Array.isArray(data) ? data : [];
                setPlaces(validPlaces);

                // Căutăm poza specifică a fiecărui obiectiv în parte
                validPlaces.forEach(p => {
                    if (p.name) {
                        fetchSpecificPlaceImage(p.name, p.id);
                    }
                });
            } catch (err) {
                console.error(err);
                setError(localLabels.errorLoad);
            } finally {
                setLoading(false);
            }
        };

        loadPlaces();
    }, [lang]);

    // Adăugare loc nou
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

            if (savedPlace && savedPlace.id) {
                fetchSpecificPlaceImage(savedPlace.name, savedPlace.id);
            }

            setName('');
            setNotes('');
        } catch (err) {
            console.error(err);
            alert(localLabels.errorAdd);
        } finally {
            setIsSaving(false);
        }
    };

    // Ștergere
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
                paddingBottom: '120px',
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
            <div style={{ padding: '0 50px', width: '100%', boxSizing: 'border-box', marginBottom: '20px' }}>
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
                <div style={{
                    padding: '0 50px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '25px',
                    width: '100%',
                    boxSizing: 'border-box'
                }}>
                    {places.map((place) => {
                        const imgUrl = placeImages[place.id] || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop";

                        return (
                            <div
                                key={place.id}
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '20px',
                                    overflow: 'hidden',
                                    boxShadow: '0 10px 20px rgba(0,0,0,0.25)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    position: 'relative'
                                }}
                            >
                                {/* Imagini dinamic asociate obiectivului */}
                                <div style={{ width: '100%', height: '180px', backgroundColor: '#1e293b', overflow: 'hidden', position: 'relative' }}>
                                    <img
                                        src={imgUrl}
                                        alt={place.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => {
                                            e.target.src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=800&auto=format&fit=crop";
                                        }}
                                    />
                                    <button
                                        onClick={() => handleDeletePlace(place.id)}
                                        style={{
                                            position: 'absolute',
                                            top: '12px',
                                            right: '12px',
                                            background: 'rgba(239, 68, 68, 0.9)',
                                            border: 'none',
                                            color: '#ffffff',
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '50%',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 'bold',
                                            fontSize: '1rem',
                                            boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                                        }}
                                        title={localLabels.deleteTooltip}
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* Conținut text */}
                                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'space-between' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 6px 0', fontSize: '1.2rem', color: '#0f172a', fontWeight: '800' }}>
                                            📍 {place.name}
                                        </h3>
                                        <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem', lineHeight: '1.4', fontWeight: '500' }}>
                                            {place.description || place.notes || localLabels.noDesc}
                                        </p>
                                    </div>

                                    {(place.trip_id || place.tripId) && (
                                        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px', marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '600' }}>
                                                📌 {localLabels.associatedDay} {place.day_number || 1}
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
                                                    padding: 0
                                                }}
                                            >
                                                {localLabels.viewTrip}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Bara Socială FIXATĂ */}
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