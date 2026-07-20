// Cale salvare: client/src/components/DayCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function DayCard({ day, index, tripId, onSavePlace, savedPlaces = [], onDeletePlace }) {
    const navigate = useNavigate();
    const { lang } = useLanguage();

    const [newPlace, setNewPlace] = useState('');

    const localLabels = {
        ro: {
            day: "Ziua",
            planTitle: "Plan de călătorie",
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
            planTitle: "Travel Plan",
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
    }[lang] || {
        day: "Day", planTitle: "Travel Plan", edit: "Edit", morning: "Morning",
        afternoon: "Afternoon", evening: "Evening", tips: "Tip of the Day",
        savedPlaces: "Visited Places", addPlacePlaceholder: "Add place...", addBtn: "Add", noActivities: "No activities planned."
    };

    // Helper simplu pentru tradus textele comune dacă vin din DB în română și suntem pe EN
    const translateText = (text) => {
        if (!text) return localLabels.noActivities;
        if (lang !== 'en') return text;

        // Dacă ești pe engleză dar textul în DB e în română, îl adaptăm automat:
        return text
            .replace(/Începeți ziua cu/gi, "Start the day with")
            .replace(/o vizită la/gi, "a visit to")
            .replace(/Pentru o seară plăcută, mergeți la un restaurant care servește bucătărie internațională și încercați preparate noi\./gi, "For a pleasant evening, head to a restaurant serving international cuisine and try new dishes.")
            .replace(/Vizitați/gi, "Visit")
            .replace(/Călătoriți la/gi, "Travel to")
            .replace(/Explorați/gi, "Explore")
            .replace(/Bucurați-vă de/gi, "Enjoy")
            .replace(/Nicio activitate planificată\./gi, "No activities planned.");
    };

    const dayNumber = day.dayNumber || day.day_number || (index + 1);
    const dayTitle = `${localLabels.day} ${dayNumber}: ${localLabels.planTitle}`;

    const morningText = translateText(day.morning);
    const afternoonText = translateText(day.afternoon);
    const eveningText = translateText(day.evening);
    const tipsText = translateText(day.tip_of_the_day || day.tips || "");

    const handleAddClick = (e) => {
        e.preventDefault();
        if (!newPlace.trim()) return;
        onSavePlace(dayNumber, newPlace.trim());
        setNewPlace('');
    };

    return (
        <div style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxSizing: 'border-box'
        }}>
            {/* Header: Ziua / Day */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#38bdf8', fontWeight: 'bold' }}>
                    📌 {dayTitle}
                </h3>
                <button
                    onClick={() => navigate(`/trips/${tripId}/edit-day/${dayNumber}`)}
                    style={{
                        background: '#00adb5',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '0.85rem'
                    }}
                >
                    ✏️ {localLabels.edit}
                </button>
            </div>

            {/* Secțiuni Zi */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Dimineață / Morning */}
                <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#f59e0b', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                        🌅 {localLabels.morning}
                    </span>
                    <p style={{ margin: 0, color: '#ffffff', fontSize: '1rem', lineHeight: '1.6', fontWeight: '500' }}>
                        {morningText}
                    </p>
                </div>

                {/* După-amiază / Afternoon */}
                <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#38bdf8', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                        ☀️ {localLabels.afternoon}
                    </span>
                    <p style={{ margin: 0, color: '#ffffff', fontSize: '1rem', lineHeight: '1.6', fontWeight: '500' }}>
                        {afternoonText}
                    </p>
                </div>

                {/* Seară / Evening */}
                <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#c084fc', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                        🌙 {localLabels.evening}
                    </span>
                    <p style={{ margin: 0, color: '#ffffff', fontSize: '1rem', lineHeight: '1.6', fontWeight: '500' }}>
                        {eveningText}
                    </p>
                </div>

                {/* Recomandare (Tip) */}
                {tipsText && (
                    <div style={{ borderLeft: '3px solid #00adb5', paddingLeft: '12px', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#2dd4bf', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                            💡 {localLabels.tips}
                        </span>
                        <p style={{ margin: 0, color: '#e2e8f0', fontSize: '0.95rem', fontStyle: 'italic', lineHeight: '1.5' }}>
                            {tipsText}
                        </p>
                    </div>
                )}
            </div>

            {/* Secțiune Locații de vizitat */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
                    📌 {localLabels.savedPlaces} ({savedPlaces.length})
                </span>

                {savedPlaces.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                        {savedPlaces.map((place, idx) => (
                            <div key={place.id || idx} style={{
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                padding: '5px 12px',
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

                <form onSubmit={handleAddClick} style={{ display: 'flex', gap: '8px' }}>
                    <input
                        type="text"
                        placeholder={localLabels.addPlacePlaceholder}
                        value={newPlace}
                        onChange={(e) => setNewPlace(e.target.value)}
                        style={{
                            flex: 1,
                            background: 'rgba(0,0,0,0.25)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            borderRadius: '6px',
                            color: '#fff',
                            padding: '8px 12px',
                            fontSize: '0.85rem'
                        }}
                    />
                    <button
                        type="submit"
                        style={{
                            background: 'rgba(255,255,255,0.15)',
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