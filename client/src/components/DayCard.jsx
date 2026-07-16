import React, { useState } from 'react';

export default function DayCard({ day, index, tripId }) {
    // Pasul 5: Gestiune collapse/expand pentru header-ul zilei
    const [isOpen, setIsOpen] = useState(false);

    // State-uri pentru funcționalitatea de adăugare/salvare loc (Save a place)
    const [showPlaceForm, setShowPlaceForm] = useState(false);
    const [placeName, setPlaceName] = useState('');
    const [placeDesc, setPlaceDesc] = useState('');
    const [placeAddress, setPlaceAddress] = useState('');
    const [isSavingPlace, setIsSavingPlace] = useState(false);

    const formattedDate = day.date ? new Date(day.date).toLocaleDateString('ro-RO', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }) : `Ziua ${index + 1}`;

    // Funcția pentru trimiterea noului loc direct în DB prin API
    const handleSavePlace = async (e) => {
        e.preventDefault();
        if (!placeName.trim()) {
            alert("Numele locului este obligatoriu!");
            return;
        }

        setIsSavingPlace(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3001/api/places', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: placeName,
                    description: placeDesc || `Salvat pentru ziua ${day.dayNumber || (index + 1)}`,
                    address: placeAddress || '',
                    trip_id: parseInt(tripId)
                })
            });

            if (response.ok) {
                alert(`Locul "${placeName}" a fost salvat cu succes în baza de date!`);
                setPlaceName('');
                setPlaceDesc('');
                setPlaceAddress('');
                setShowPlaceForm(false);
            } else {
                const errData = await response.json();
                alert(`Eroare la salvare: ${errData.message || 'Ceva nu a mers bine.'}`);
            }
        } catch (error) {
            console.error("Eroare salvare loc:", error);
            alert("Eroare de rețea la salvarea locului.");
        } finally {
            setIsSavingPlace(false);
        }
    };

    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            marginBottom: '15px',
            overflow: 'hidden',
            transition: 'all 0.3s ease'
        }}>
            {/* Pasul 5: Header cu toggle */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    padding: '16px 20px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    userSelect: 'none'
                }}
            >
                <div>
                    <h4 style={{ margin: '0', fontSize: '1.15rem', color: '#00adb5' }}>
                        ☀️ {day.title || `Ziua ${day.dayNumber || (index + 1)}`}
                    </h4>
                    <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{formattedDate}</span>
                </div>
                <span style={{ fontSize: '1.2rem', color: '#00adb5' }}>
                    {isOpen ? '▲' : '▼'}
                </span>
            </div>

            {/* Conținut expandat */}
            {isOpen && (
                <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '15px' }}>

                    {/* Cele 3 secțiuni colorate (Morning, Afternoon, Evening) */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>

                        {/* Morning */}
                        <div style={{ background: 'rgba(255, 160, 0, 0.1)', borderLeft: '4px solid #ffa000', padding: '12px', borderRadius: '4px' }}>
                            <strong style={{ color: '#ffa000', display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>🌅 Dimineață (Morning)</strong>
                            <p style={{ margin: '0', fontSize: '0.9rem', color: '#f8fafc' }}>{day.morning || 'Timp liber sau mic dejun la hotel.'}</p>
                        </div>

                        {/* Afternoon */}
                        <div style={{ background: 'rgba(0, 173, 181, 0.1)', borderLeft: '4px solid #00adb5', padding: '12px', borderRadius: '4px' }}>
                            <strong style={{ color: '#00adb5', display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>☀️ Amiază (Afternoon)</strong>
                            <p style={{ margin: '0', fontSize: '0.9rem', color: '#f8fafc' }}>{day.afternoon || 'Vizitarea principalelor puncte de atracție.'}</p>
                        </div>

                        {/* Evening */}
                        <div style={{ background: 'rgba(156, 39, 176, 0.1)', borderLeft: '4px solid #9c27b0', padding: '12px', borderRadius: '4px' }}>
                            <strong style={{ color: '#9c27b0', display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>🌙 Seară (Evening)</strong>
                            <p style={{ margin: '0', fontSize: '0.9rem', color: '#f8fafc' }}>{day.evening || 'Cină deosebită în oraș.'}</p>
                        </div>

                    </div>

                    {/* Sfatul zilei */}
                    <div style={{ background: 'rgba(76, 175, 80, 0.08)', border: '1px dashed #4caf50', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>
                        <span style={{ fontWeight: 'bold', color: '#4caf50' }}>💡 Sfatul Zilei:</span> {day.tip_of_the_day || "Bucură-te de experiențele neplanificate și explorează orașul!"}
                    </div>

                    {/* Acțiuni */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '15px', marginTop: '10px' }}>

                        {/* Butonul Save a place */}
                        <button
                            onClick={() => setShowPlaceForm(!showPlaceForm)}
                            style={{
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                color: '#fff',
                                padding: '8px 14px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.85rem',
                                fontWeight: 'bold'
                            }}
                        >
                            📍 Save a place
                        </button>
                    </div>

                    {/* Formular dinamic pentru adăugarea unui loc */}
                    {showPlaceForm && (
                        <form onSubmit={handleSavePlace} style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            padding: '15px',
                            borderRadius: '8px',
                            marginTop: '10px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px'
                        }}>
                            <h5 style={{ margin: '0 0 5px 0', color: '#00adb5', fontSize: '0.95rem' }}>Adaugă un loc interesant în această zi</h5>

                            <input
                                type="text"
                                placeholder="Numele locului (ex: Big Ben)"
                                value={placeName}
                                onChange={(e) => setPlaceName(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    background: 'rgba(0, 0, 0, 0.3)',
                                    color: '#fff',
                                    fontSize: '0.85rem',
                                    boxSizing: 'border-box'
                                }}
                            />

                            <input
                                type="text"
                                placeholder="Adresă (opțional)"
                                value={placeAddress}
                                onChange={(e) => setPlaceAddress(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    background: 'rgba(0, 0, 0, 0.3)',
                                    color: '#fff',
                                    fontSize: '0.85rem',
                                    boxSizing: 'border-box'
                                }}
                            />

                            <textarea
                                placeholder="Scurtă descriere..."
                                value={placeDesc}
                                onChange={(e) => setPlaceDesc(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    background: 'rgba(0, 0, 0, 0.3)',
                                    color: '#fff',
                                    fontSize: '0.85rem',
                                    minHeight: '60px',
                                    boxSizing: 'border-box',
                                    resize: 'vertical'
                                }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '5px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowPlaceForm(false)}
                                    style={{ background: 'transparent', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: '0.8rem' }}
                                >
                                    Anulează
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingPlace}
                                    style={{
                                        background: '#4caf50',
                                        border: 'none',
                                        color: '#fff',
                                        padding: '5px 12px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {isSavingPlace ? 'Se salvează...' : 'Salvează în DB'}
                                </button>
                            </div>
                        </form>
                    )}

                </div>
            )}
        </div>
    );
}