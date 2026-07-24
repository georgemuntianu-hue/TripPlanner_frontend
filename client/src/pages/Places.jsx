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

    const [name, setName] = useState('');
    const [notes, setNotes] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const localLabels = {
        ro: {
            title: "LOCURI SALVATE",
            subtitle: "Salvează și gestionează toate locațiile tale preferate.",
            backBtn: "Dashboard",
            nameLabel: "Nume Locație *",
            namePlaceholder: "Ex: Casa de Cultură, Cetate...",
            notesLabel: "Notițe / Descriere",
            notesPlaceholder: "Ex: Apus frumos, deschis până la 22:00...",
            saveBtn: "Adaugă Locație",
            savingBtn: "Se salvează...",
            sectionTitle: "Toate Locurile",
            emptyTitle: "Nu ai adăugat încă nicio locație favorită!",
            emptySubtitle: "Folosește bara de mai sus pentru a salva locurile de vizitat!",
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
            title: "SAVED PLACES",
            subtitle: "Save and manage all your favorite locations.",
            backBtn: "Dashboard",
            nameLabel: "Location Name *",
            namePlaceholder: "e.g. Cultural Center, Fortress...",
            notesLabel: "Notes / Description",
            notesPlaceholder: "e.g. Nice sunset spot, open until 10 PM...",
            saveBtn: "Add Place",
            savingBtn: "Saving...",
            sectionTitle: "All Places",
            emptyTitle: "You haven't saved any locations yet!",
            emptySubtitle: "Use the bar above to save places to visit!",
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

    // 🔍 Căutare inteligentă imagine pe Wikipedia
    const fetchExactWikipediaImage = async (placeName, placeId) => {
        if (!placeName) return;
        const cleanQuery = placeName.trim();

        const languages = ['ro', 'en'];

        for (const wikiLang of languages) {
            try {
                const searchUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&format=json&origin=*`;
                const searchRes = await fetch(searchUrl);

                if (!searchRes.ok) continue;

                const searchData = await searchRes.json();
                const firstResult = searchData?.query?.search?.[0];

                if (firstResult && firstResult.title) {
                    const pageTitle = firstResult.title;

                    const summaryUrl = `https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
                    const summaryRes = await fetch(summaryUrl);

                    if (summaryRes.ok) {
                        const summaryData = await summaryRes.json();
                        const imageUrl = summaryData.originalimage?.source || summaryData.thumbnail?.source;

                        if (imageUrl) {
                            setPlaceImages(prev => ({ ...prev, [placeId]: imageUrl }));
                            return;
                        }
                    }
                }
            } catch (err) {
                console.warn(`Wikipedia search failed for ${cleanQuery}:`, err);
            }
        }

        const fallbackUrl = `https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=800&auto=format&fit=crop`;
        setPlaceImages(prev => ({ ...prev, [placeId]: fallbackUrl }));
    };

    useEffect(() => {
        const loadPlaces = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getPlaces();
                const validPlaces = Array.isArray(data) ? data : [];
                setPlaces(validPlaces);

                validPlaces.forEach(p => {
                    const pId = p.id || p._id;
                    if (p.name && pId) {
                        fetchExactWikipediaImage(p.name, pId);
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

    const handleAddPlace = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsSaving(true);
        try {
            const newPlaceData = {
                name: name.trim(),
                notes: notes.trim(),
                description: notes.trim(),
                tripId: null,
                dayNumber: null
            };

            const savedPlace = await createPlace(newPlaceData);
            setPlaces(prevPlaces => [savedPlace, ...prevPlaces]);

            const newId = savedPlace?.id || savedPlace?._id;
            if (newId) {
                fetchExactWikipediaImage(savedPlace.name, newId);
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

    const handleDeletePlace = async (placeId) => {
        const confirmDelete = window.confirm(localLabels.confirmDelete);
        if (!confirmDelete) return;

        try {
            await deletePlace(placeId);
            setPlaces(prevPlaces => prevPlaces.filter(p => (p.id || p._id) !== placeId));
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
                paddingTop: '60px',
                paddingBottom: '120px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <style>{`
                /* 🌟 REGLARE DIMENSIUNE TITLU PENTRU DESKTOP SI MOBIL */
                .responsive-page-title {
                    font-size: 3.2rem !important;
                    font-weight: 900 !important;
                    color: #ffffff !important;
                    letter-spacing: 2px !important;
                    text-shadow: 0 3px 10px rgba(0, 0, 0, 0.75) !important;
                    margin: 0 0 8px 0 !important;
                    line-height: 1.1 !important;
                }

                /* BARA ALBĂ IDENTICĂ CU CEA DIN DASHBOARD */
                .places-white-bar {
                    background: #ffffff;
                    border-radius: 16px;
                    padding: 12px 20px;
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

                .places-input-segment {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    border-right: 1px solid #e2e8f0;
                    padding: 0 12px;
                }

                .places-input-segment:last-of-type {
                    border-right: none;
                }

                .places-input-label {
                    font-size: 0.7rem;
                    font-weight: 700;
                    color: #64748b;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .places-clean-input {
                    background: transparent !important;
                    border: none !important;
                    outline: none !important;
                    color: #1e293b !important;
                    font-weight: 700 !important;
                    font-size: 1rem !important;
                    padding: 4px 0 !important;
                    width: 100% !important;
                }

                .places-clean-input::placeholder {
                    color: #94a3b8 !important;
                    font-weight: 500 !important;
                }

                .places-add-btn {
                    background: #00adb5;
                    color: #ffffff;
                    border: none;
                    padding: 12px 24px;
                    font-size: 0.85rem;
                    font-weight: 800;
                    border-radius: 8px;
                    cursor: pointer;
                    text-transform: uppercase;
                    letter-spacing: 0.03em;
                    transition: all 0.2s;
                    white-space: nowrap;
                    box-shadow: 0 4px 12px rgba(0, 173, 181, 0.3);
                }

                .places-add-btn:hover {
                    background: #008c93;
                    transform: scale(1.02);
                }

                /* 📱 REGULI RESPONSIVE PENTRU ECRANE DE MOBIL */
                @media (max-width: 768px) {
                    .side-social-bar {
                        display: none !important;
                    }
                    .responsive-page-title {
                        font-size: 1.8rem !important; /* 👈 Dimensiune mică pe mobil */
                        letter-spacing: 1px !important;
                    }
                    .places-subtitle-badge {
                        font-size: 0.85rem !important;
                        padding: 4px 12px !important;
                    }
                    .places-white-bar {
                        flex-direction: column;
                        padding: 16px;
                        gap: 12px;
                    }
                    .places-input-segment {
                        border-right: none !important;
                        border-bottom: 1px solid #e2e8f0;
                        padding: 0 0 10px 0;
                        width: 100%;
                    }
                    .places-add-btn {
                        width: 100%;
                    }
                }
            `}</style>

            {/* TITLU PRINCIPAL COMPACT PENTRU MOBIL & DESKTOP */}
            <div style={{ textAlign: 'center', marginBottom: '20px', padding: '0 16px', marginTop: '10px' }}>
                <h1 className="responsive-page-title">
                    {localLabels.title}
                </h1>

                <p className="places-subtitle-badge" style={{
                    color: '#ffffff',
                    fontWeight: '700',
                    fontSize: '0.95rem',
                    margin: '4px 0 10px 0',
                    textShadow: '0 2px 8px rgba(0, 0, 0, 0.8)',
                    background: 'rgba(15, 23, 42, 0.55)',
                    padding: '4px 16px',
                    borderRadius: '20px',
                    backdropFilter: 'blur(4px)',
                    display: 'inline-block'
                }}>
                    {localLabels.subtitle}
                </p>

                <div style={{ display: 'block', marginTop: '4px' }}>
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            background: 'rgba(15, 23, 42, 0.65)',
                            backdropFilter: 'blur(6px)',
                            border: '1px solid rgba(255,255,255,0.3)',
                            color: '#fff',
                            padding: '6px 18px',
                            borderRadius: '30px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.8rem',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                        }}
                    >
                        ⬅️ {localLabels.backBtn}
                    </button>
                </div>
            </div>

            {/* FORMULAR BARA ALBĂ */}
            <form onSubmit={handleAddPlace} className="places-white-bar">
                <div className="places-input-segment" style={{ flex: '1' }}>
                    <span className="places-input-label">{localLabels.nameLabel}</span>
                    <input
                        type="text"
                        className="places-clean-input"
                        placeholder={localLabels.namePlaceholder}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div className="places-input-segment" style={{ flex: '1.5' }}>
                    <span className="places-input-label">{localLabels.notesLabel}</span>
                    <input
                        type="text"
                        className="places-clean-input"
                        placeholder={localLabels.notesPlaceholder}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSaving}
                    className="places-add-btn"
                >
                    ➕ {isSaving ? localLabels.savingBtn : localLabels.saveBtn}
                </button>
            </form>

            {/* SECTIUNEA TITLU LISTĂ */}
            <div style={{ textAlign: 'center', margin: '10px auto 20px auto', padding: '0 16px', maxWidth: '800px' }}>
                <h2 style={{
                    color: '#ffffff',
                    fontSize: '1.5rem',
                    fontWeight: '800',
                    margin: 0,
                    textShadow: '0 3px 10px rgba(0, 0, 0, 0.85)'
                }}>
                    🗺️ {localLabels.sectionTitle}
                </h2>
            </div>

            {/* GRID LOCURI SALVATE */}
            {places.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    padding: '30px 20px',
                    borderRadius: '20px',
                    maxWidth: '550px',
                    margin: '0 16px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
                }}>
                    <p style={{ color: '#ffffff', fontSize: '1rem', fontWeight: '600', marginBottom: '10px' }}>
                        {localLabels.emptyTitle}
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>
                        {localLabels.emptySubtitle}
                    </p>
                </div>
            ) : (
                <div style={{
                    padding: '0 16px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '20px',
                    width: '100%',
                    maxWidth: '1050px',
                    boxSizing: 'border-box'
                }}>
                    {places.map((place) => {
                        const placeId = place.id || place._id;
                        const imgUrl = placeImages[placeId] || "https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=800&auto=format&fit=crop";

                        return (
                            <div
                                key={placeId}
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '20px',
                                    overflow: 'hidden',
                                    boxShadow: '0 10px 20px rgba(0,0,0,0.25)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justify: 'space-between',
                                    position: 'relative'
                                }}
                            >
                                <div style={{ width: '100%', height: '180px', backgroundColor: '#1e293b', overflow: 'hidden', position: 'relative' }}>
                                    <img
                                        src={imgUrl}
                                        alt={place.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://images.unsplash.com/photo-1477959858617-67f30ac4ce78?q=80&w=800&auto=format&fit=crop";
                                        }}
                                    />
                                    <button
                                        onClick={() => handleDeletePlace(placeId)}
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
                                            justify: 'center',
                                            fontWeight: 'bold',
                                            fontSize: '1rem',
                                            boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                                        }}
                                        title={localLabels.deleteTooltip}
                                    >
                                        ×
                                    </button>
                                </div>

                                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'space-between' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', color: '#0f172a', fontWeight: '800' }}>
                                            📍 {place.name}
                                        </h3>
                                        <p style={{ margin: 0, color: '#475569', fontSize: '0.85rem', lineHeight: '1.4', fontWeight: '500' }}>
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

            {/* Bara Socială Fixată */}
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