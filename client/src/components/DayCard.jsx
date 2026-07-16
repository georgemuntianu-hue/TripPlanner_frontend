// Cale salvare: client/src/components/DayCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function DayCard({ day, index, tripId, onSavePlace, savedPlaces = [], onDeletePlace }) {
    const navigate = useNavigate();
    const [showPlaceForm, setShowPlaceForm] = useState(false);
    const [placeName, setPlaceName] = useState('');

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        if (!placeName.trim()) return;

        try {
            if (onSavePlace) {
                await onSavePlace(day.dayNumber || index + 1, placeName);
            }
            setPlaceName('');
            setShowPlaceForm(false);
        } catch (err) {
            console.error("Eroare la salvarea locului:", err);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSave(e);
        }
    };

    if (!day) return null;

    const currentDayNum = day.dayNumber || index + 1;

    return (
        <div style={{
            backgroundColor: '#162421',
            padding: '24px',
            borderRadius: '12px',
            border: '1px solid #2a3d3a',
            color: '#e2e8f0',
            width: '100%',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ color: '#ffcc00', margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>
                    # Ziua {currentDayNum}
                </h4>
                <button
                    onClick={() => navigate(`/trips/${tripId}/edit/${currentDayNum}`)}
                    style={{
                        background: '#00adb5',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                    }}
                >
                    ✏️ Editează
                </button>
            </div>

            <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#ffb300', textTransform: 'uppercase', marginBottom: '4px' }}>
                    🌅 AM (Morning)
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                    {day.morning || "Relaxare dimineața."}
                </p>
            </div>

            <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#29b6f6', textTransform: 'uppercase', marginBottom: '4px' }}>
                    ☀️ PM (Afternoon)
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                    {day.afternoon || "Vizitare obiective după-amiaza."}
                </p>
            </div>

            <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#ab47bc', textTransform: 'uppercase', marginBottom: '4px' }}>
                    🌙 EVE (Evening)
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                    {day.evening || "Cină romantică și plimbare seara."}
                </p>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
                    💡 Log Activități / Tip of the day
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    {day.tip_of_the_day || "Urmează programul planificat!"}
                </p>
            </div>

            {savedPlaces.length > 0 && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#00adb5', textTransform: 'uppercase', marginBottom: '6px' }}>
                        📍 Locații salvate:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {savedPlaces.map((place, pIdx) => (
                            <span
                                key={place.id || pIdx}
                                style={{
                                    background: '#0f1716',
                                    border: '1px solid #2a3d3a',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '0.8rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}
                            >
                                🗺️ {place.name}
                                <button
                                    onClick={() => onDeletePlace && onDeletePlace(currentDayNum, place.id, pIdx)}
                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0, fontSize: '0.85rem' }}
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div style={{ marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                {!showPlaceForm ? (
                    <button
                        onClick={() => setShowPlaceForm(true)}
                        style={{
                            background: 'transparent',
                            border: '1px solid #00adb5',
                            color: '#00adb5',
                            padding: '6px 12px',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        + SAVE PLACE
                    </button>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: '#0f1716', padding: '12px', borderRadius: '8px', border: '1px solid #2a3d3a' }}>
                        <input
                            type="text"
                            placeholder="Numele locului de salvat..."
                            value={placeName}
                            onChange={(e) => setPlaceName(e.target.value)}
                            onKeyDown={handleKeyDown}
                            style={{
                                background: '#162421',
                                border: '1px solid #334442',
                                color: '#fff',
                                padding: '8px',
                                borderRadius: '4px',
                                fontSize: '0.85rem',
                                width: '100%',
                                boxSizing: 'border-box'
                            }}
                            autoFocus
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={handleSave} style={{ background: '#00adb5', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer' }}>
                                Save
                            </button>
                            <button onClick={() => { setShowPlaceForm(false); setPlaceName(''); }} style={{ background: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '6px 12px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer' }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}