// Cale salvare: client/src/components/DayCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext'; // Importăm contextul de limbă

export default function DayCard({ day, index, tripId, onSavePlace, savedPlaces = [], onDeletePlace }) {
    const navigate = useNavigate();
    const { lang } = useLanguage(); // Preluăm limba selectată curent

    const [newPlace, setNewPlace] = useState('');

    // Traduceri rapide dedicate exclusiv structurii cardului de zi
    const localLabels = {
        ro: {
            day: "Ziua",
            edit: "Editează",
            morning: "Dimineață",
            afternoon: "După-amiază",
            evening: "Seară",
            tips: "Recomandarea zilei",
            savedPlaces: "Locații vizitate",
            addPlacePlaceholder: "Adaugă loc (ex: restaurant, muzeu)...",
            addBtn: "Adaugă",
            noActivities: "Nicio activitate planificată."
        },
        en: {
            day: "Day",
            edit: "Edit",
            morning: "Morning",
            afternoon: "Afternoon",
            evening: "Evening",
            tips: "Tip of the Day",
            savedPlaces: "Visited Places",
            addPlacePlaceholder: "Add place (e.g. restaurant, museum)...",
            addBtn: "Add",
            noActivities: "No activities planned."
        }
    }[lang] || { ro: {} };

    // Extagem în siguranță datele zilei, indiferent de formatul bazei de date (camelCase / snake_case)
    const dayNumber = day.dayNumber || day.day_number || (index + 1);
    const dayTitle = day.title || `${localLabels.day} ${dayNumber}`;
    const morningText = day.morning || localLabels.noActivities;
    const afternoonText = day.afternoon || localLabels.noActivities;
    const eveningText = day.evening || localLabels.noActivities;
    const tipsText = day.tip_of_the_day || day.tips || "";

    const handleAddClick = (e) => {
        e.preventDefault();
        if (!newPlace.trim()) return;
        onSavePlace(dayNumber, newPlace.trim());
        setNewPlace('');
    };

    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxSizing: 'border-box'
        }}>
            {/* Header: Ziua X + Buton Edit */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.4rem', color: '#fff' }}># {dayTitle}</h3>
                <button
                    // CUM ESTE ACUM:
                    onClick={() => navigate(`/trips/${tripId}/edit/${dayNumber}`)}
                    style={{
                        background: '#14b8a6',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                >
                    ✏️ {localLabels.edit}
                </button>
            </div>

            {/* Secțiuni Zi */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Dimineață */}
                <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#ffa000', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                        🌅 {localLabels.morning}
                    </span>
                    <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.5' }}>{morningText}</p>
                </div>

                {/* După-amiază */}
                <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#00bcd4', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                        ☀️ {localLabels.afternoon}
                    </span>
                    <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.5' }}>{afternoonText}</p>
                </div>

                {/* Seară */}
                <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#9c27b0', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                        🌙 {localLabels.evening}
                    </span>
                    <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.5' }}>{eveningText}</p>
                </div>

                {/* Recomandare (Tip) */}
                {tipsText && (
                    <div style={{ background: 'rgba(20, 184, 166, 0.05)', borderLeft: '3px solid #14b8a6', padding: '10px 12px', borderRadius: '0 8px 8px 0', marginTop: '5px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#14b8a6', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                            💡 {localLabels.tips}
                        </span>
                        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.88rem', fontStyle: 'italic' }}>{tipsText}</p>
                    </div>
                )}
            </div>

            {/* Secțiune Locații de vizitat (MySQL integration) */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '15px', marginTop: '5px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
                    📌 {localLabels.savedPlaces} ({savedPlaces.length})
                </span>

                {/* Listă locuri salvate */}
                {savedPlaces.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                        {savedPlaces.map((place, idx) => (
                            <div key={place.id || idx} style={{
                                background: 'rgba(255,255,255,0.06)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                padding: '5px 10px',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '0.85rem'
                            }}>
                                <span style={{ color: '#fff' }}>📍 {place.name}</span>
                                <button
                                    onClick={() => onDeletePlace(dayNumber, place.id, idx)}
                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', padding: 0, cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', lineHeight: 1 }}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Formular rapid adăugare loc direct pe zi */}
                <form onSubmit={handleAddClick} style={{ display: 'flex', gap: '8px' }}>
                    <input
                        type="text"
                        placeholder={localLabels.addPlacePlaceholder}
                        value={newPlace}
                        onChange={(e) => setNewPlace(e.target.value)}
                        style={{
                            flex: 1,
                            background: 'rgba(0,0,0,0.15)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '6px',
                            color: '#fff',
                            padding: '8px 12px',
                            fontSize: '0.85rem'
                        }}
                    />
                    <button
                        type="submit"
                        style={{
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            color: '#fff',
                            padding: '8px 14px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: 'bold'
                        }}
                    >
                        {localLabels.addBtn}
                    </button>
                </form>
            </div>
        </div>
    );
}