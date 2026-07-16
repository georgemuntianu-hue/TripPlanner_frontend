import React, { useState } from 'react';

export default function DayCard({ day, index, onSavePlace, savedPlaces = [], onDeletePlace }) {
    // 1. State-urile cerute de task
    const [showPlaceForm, setShowPlaceForm] = useState(false);
    const [placeName, setPlaceName] = useState('');

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        if (!placeName.trim()) return;

        try {
            // 3. Apelez funcția onSavePlace primită ca prop
            if (onSavePlace) {
                await onSavePlace(day.id || index + 1, placeName);
            }
            // Reset și ascundere la succes
            setPlaceName('');
            setShowPlaceForm(false);
        } catch (err) {
            console.error("Eroare la salvarea locului:", err);
        }
    };

    // 4. Suport pentru tasta Enter pe input
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSave(e);
        }
    };

    if (!day) return null;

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
            {/* Header-ul cardului */}
            <h4 style={{ color: '#ffcc00', margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>
                # Ziua {day.dayNumber || index + 1}
            </h4>

            {/* 5. Secțiunile stilizate cu culorile corecte */}
            {/* Morning (Amber) */}
            <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#ffb300', textTransform: 'uppercase', marginBottom: '4px' }}>
                    🌅 AM (Morning)
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                    {day.morning || "Relaxare dimineața."}
                </p>
            </div>

            {/* Afternoon (Blue) */}
            <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#29b6f6', textTransform: 'uppercase', marginBottom: '4px' }}>
                    ☀️ PM (Afternoon)
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                    {day.afternoon || "Vizitare obiective după-amiaza."}
                </p>
            </div>

            {/* Evening (Purple) */}
            <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#ab47bc', textTransform: 'uppercase', marginBottom: '4px' }}>
                    🌙 EVE (Evening)
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                    {day.evening || "Cină romantică și plimbare seara."}
                </p>
            </div>

            {/* Tip of the Day */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
                    💡 Log Activități / Tip of the day
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    {day.tip_of_the_day || "Urmează programul planificat!"}
                </p>
            </div>

            {/* ZONA DE AFIȘARE LOCURI SALVATE */}
            {savedPlaces.length > 0 && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#00adb5', textTransform: 'uppercase', marginBottom: '6px' }}>
                        📍 Locații salvate:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {savedPlaces.map((place, pIdx) => (
                            <span
                                key={pIdx}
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
                                🗺️ {place}
                                <button
                                    onClick={() => onDeletePlace && onDeletePlace(day.id || index + 1, pIdx)}
                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0, fontSize: '0.85rem' }}
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* 2. Zona buton + mini-formular sub footer-ul zilei */}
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
                            <button
                                onClick={handleSave}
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
                                Save
                            </button>
                            <button
                                onClick={() => {
                                    setShowPlaceForm(false);
                                    setPlaceName('');
                                }}
                                style={{
                                    background: 'transparent',
                                    color: '#ef4444',
                                    border: '1px solid #ef4444',
                                    padding: '6px 12px',
                                    borderRadius: '4px',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}