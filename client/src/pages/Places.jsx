// Cale salvare: client/src/pages/Places.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlaces, createPlace, deletePlace } from '../api/places';

export default function Places() {
    const navigate = useNavigate();
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State pentru formularul de adăugare loc nou
    const [name, setName] = useState('');
    const [notes, setNotes] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // 1. La mount, încărcăm locurile din baza de date MySQL
    useEffect(() => {
        const loadPlaces = async () => {
            try {
                setLoading(true);
                const data = await getPlaces();
                setPlaces(data);
            } catch (err) {
                console.error(err);
                setError("Nu s-au putut încărca locațiile salvate.");
            } finally {
                setLoading(false);
            }
        };

        loadPlaces();
    }, []);

    // 2. Adăugarea unui loc nou fără refresh (prepend-ează în state și resetează form-ul)
    const handleAddPlace = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsSaving(true);
        try {
            const newPlaceData = {
                name: name.trim(),
                notes: notes.trim(),
                tripId: null, // Loc adăugat global din această pagină
                dayNumber: null
            };

            const savedPlace = await createPlace(newPlaceData);

            // Prepend în starea locală din React (se adaugă la începutul listei)
            setPlaces(prevPlaces => [savedPlace, ...prevPlaces]);

            // Resetăm formularul
            setName('');
            setNotes('');
        } catch (err) {
            console.error(err);
            alert("⚠️ Nu s-a putut adăuga locația.");
        } finally {
            setIsSaving(false);
        }
    };

    // 3. Ștergere cu confirmare direct din listă (fără refresh)
    const handleDeletePlace = async (placeId) => {
        const confirmDelete = window.confirm("Sigur doriți să ștergeți această locație salvată?");
        if (!confirmDelete) return;

        try {
            await deletePlace(placeId);

            // Filtram starea ca să o eliminăm vizual instant
            setPlaces(prevPlaces => prevPlaces.filter(p => p.id !== placeId));
        } catch (err) {
            console.error(err);
            alert("⚠️ Nu s-a putut șterge locația.");
        }
    };

    if (loading) return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Se încarcă locațiile...</div>;
    if (error) return <div style={{ color: '#ff8a80', padding: '40px', textAlign: 'center' }}>⚠️ {error}</div>;

    return (
        <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto', color: '#fff', boxSizing: 'border-box' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ margin: 0, fontSize: '2rem' }}>📍 Locații Salvate</h1>
                <button
                    onClick={() => navigate('/dashboard')}
                    style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Înapoi la Dashboard
                </button>
            </div>

            {/* Formular Adăugare Loc Nou */}
            <div style={{
                backgroundColor: '#162421',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #2a3d3a',
                marginBottom: '30px'
            }}>
                <h3 style={{ margin: '0 0 15px 0', color: '#ffcc00' }}>✨ Salvează o locație nouă</h3>
                <form onSubmit={handleAddPlace} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 'bold' }}>Nume Locație *</label>
                            <input
                                type="text"
                                placeholder="Ex: Colosseum, Pizza Bruti..."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={{ backgroundColor: '#0f1716', border: '1px solid #2a3d3a', color: '#fff', padding: '10px', borderRadius: '6px' }}
                                required
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 'bold' }}>Notițe / Descriere</label>
                            <input
                                type="text"
                                placeholder="Ex: Cel mai bun apus de soare, deschis până la 22:00..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                style={{ backgroundColor: '#0f1716', border: '1px solid #2a3d3a', color: '#fff', padding: '10px', borderRadius: '6px' }}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isSaving}
                        style={{
                            alignSelf: 'flex-start',
                            backgroundColor: '#00adb5',
                            color: '#fff',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        {isSaving ? 'Se salvează...' : 'Adaugă Locație'}
                    </button>
                </form>
            </div>

            {/* Listarea Locațiilor Salvate */}
            <h2 style={{ fontSize: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '20px' }}>🗺️ Toate Locurile</h2>

            {places.length === 0 ? (
                /* Empty State cu Instrucțiuni */
                <div style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px dashed rgba(255, 255, 255, 0.15)',
                    padding: '40px 20px',
                    borderRadius: '12px',
                    textAlign: 'center',
                    marginTop: '20px'
                }}>
                    <p style={{ color: '#cbd5e1', fontSize: '1.1rem', margin: '0 0 10px 0', fontWeight: 'bold' }}>
                        Nu ai adăugat încă nicio locație favorită!
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.95rem', margin: 0 }}>
                        Folosește formularul de mai sus pentru a salva locurile de vizitat sau accesează itinerariile din Dashboard pentru a le asocia pe zile!
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {places.map((place) => (
                        <div
                            key={place.id}
                            style={{
                                backgroundColor: '#162421',
                                padding: '20px',
                                borderRadius: '10px',
                                border: '1px solid #2a3d3a',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                gap: '15px'
                            }}
                        >
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#ffcc00' }}>🗺️ {place.name}</h3>
                                    <button
                                        onClick={() => handleDeletePlace(place.id)}
                                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}
                                        title="Șterge locația"
                                    >
                                        ×
                                    </button>
                                </div>
                                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', margin: '10px 0 0 0', lineHeight: '1.4' }}>
                                    {place.description || place.notes || "Fără descriere adăugată."}
                                </p>
                            </div>

                            {/* Dacă locul are un trip asociat, afișează un link către acel trip */}
                            {place.trip_id && (
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                        Asociat zilei {place.day_number || 1}
                                    </span>
                                    <button
                                        onClick={() => navigate(`/trips/${place.trip_id}`)}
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
                                        Vezi Trip →
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}