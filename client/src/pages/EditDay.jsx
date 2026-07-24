// Cale salvare: client/src/pages/EditDay.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrip } from '../api/trips';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function EditDay() {
    const params = useParams();
    const id = params.id || params.tripId;
    const dayId = params.dayId || params.dayNumber || "1";

    const navigate = useNavigate();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [title, setTitle] = useState('');
    const [morning, setMorning] = useState('');
    const [afternoon, setAfternoon] = useState('');
    const [evening, setEvening] = useState('');
    const [tips, setTips] = useState('');

    const [originalData, setOriginalData] = useState(null);

    const localLabels = {
        ro: {
            backBtn: "← Înapoi",
            editTitle: "✏️ Editează Ziua",
            editSubtitle: "Modificările vor fi stocate persistent.",
            titleLabel: "Titlu Zi",
            morningLabel: "🌅 Activități de Dimineață",
            afternoonLabel: "☀️ Activități de După-amiază",
            eveningLabel: "🌙 Activități de Seară",
            tipsLabel: "💡 Recomandarea Zilei / Sfaturi",
            charCount: "caractere",
            saveBtn: "Salvează Modificările",
            resetBtn: "🔄 Resetează AI",
            cancelBtn: "Anulează",
            confirmReset: "Sigur vrei să resetezi câmpurile la valorile originale?",
            dbError: "Eroare la încărcarea datelor din baza de date.",
            missingIdError: "ID-ul călătoriei lipsește din URL.",
            noServerData: "Nu s-au putut prelua datele de la server.",
            dbSaveSuccess: "💾 Modificările au fost salvate cu succes!",
            localSaveSuccess: "💾 Salvat local cu succes! (Serverul a dat o eroare, dar datele au fost reținute în browser)",
            defaultMorning: "Mic dejun la hotel.",
            defaultAfternoon: "Vizitare obiective.",
            defaultEvening: "Cină tradițională.",
            defaultTips: "Urmează programul planificat!",
            defaultTitle: "Explorare locală"
        },
        en: {
            backBtn: "← Back",
            editTitle: "✏️ Edit Day",
            editSubtitle: "Changes will be saved persistently.",
            titleLabel: "Day Title",
            morningLabel: "🌅 Morning Activities",
            afternoonLabel: "☀️ Afternoon Activities",
            eveningLabel: "🌙 Evening Activities",
            tipsLabel: "💡 Tip of the Day / Tips",
            charCount: "characters",
            saveBtn: "Save Changes",
            resetBtn: "🔄 Reset AI",
            cancelBtn: "Cancel",
            confirmReset: "Are you sure you want to reset the fields to original values?",
            dbError: "Error loading data from database.",
            missingIdError: "Trip ID is missing from URL.",
            noServerData: "Could not retrieve data from server.",
            dbSaveSuccess: "💾 Changes saved successfully!",
            localSaveSuccess: "💾 Saved locally! (Data retained in browser)",
            defaultMorning: "Breakfast at hotel.",
            defaultAfternoon: "Sightseeing.",
            defaultEvening: "Traditional dinner.",
            defaultTips: "Follow the planned schedule!",
            defaultTitle: "Local exploration"
        }
    }[lang] || { ro: {} };

    useEffect(() => {
        let isMounted = true;

        const fetchDayData = async () => {
            try {
                setLoading(true);
                setError(null);

                if (!id) {
                    throw new Error(localLabels.missingIdError);
                }

                const tripData = await getTrip(id);

                if (!tripData) {
                    throw new Error(localLabels.noServerData);
                }

                let currentDay = null;

                const localSavedActs = localStorage.getItem(`trip_activities_${id}`);
                if (localSavedActs) {
                    try {
                        const parsedActs = JSON.parse(localSavedActs);
                        const actsForDay = parsedActs[dayId];
                        if (actsForDay) {
                            currentDay = actsForDay;
                        }
                    } catch (e) {
                        console.error(e);
                    }
                }

                if (!currentDay && tripData.days && Array.isArray(tripData.days)) {
                    currentDay = tripData.days.find(
                        (d) => (d.id && d.id.toString() === dayId.toString()) ||
                            (d.dayNumber && d.dayNumber.toString() === dayId.toString()) ||
                            (d.day_number && d.day_number.toString() === dayId.toString())
                    );
                }

                if (!currentDay) {
                    currentDay = {
                        id: dayId,
                        dayNumber: parseInt(dayId),
                        title: `Ziua ${dayId}: ${localLabels.defaultTitle}`,
                        morning: localLabels.defaultMorning,
                        afternoon: localLabels.defaultAfternoon,
                        evening: localLabels.defaultEvening,
                        tip_of_the_day: localLabels.defaultTips
                    };
                }

                if (isMounted) {
                    setTitle(currentDay.title || `Ziua ${dayId}`);
                    setMorning(currentDay.morning || '');
                    setAfternoon(currentDay.afternoon || '');
                    setEvening(currentDay.evening || '');
                    setTips(currentDay.tip_of_the_day || currentDay.tips || '');

                    setOriginalData({
                        title: currentDay.title || `Ziua ${dayId}`,
                        morning: currentDay.morning || 'Relaxare dimineața.',
                        afternoon: currentDay.afternoon || 'Vizitare obiective după-amiaza.',
                        evening: currentDay.evening || 'Cină romantică.',
                        tips: currentDay.tip_of_the_day || currentDay.tips || 'Urmează programul!'
                    });
                }

            } catch (err) {
                console.error(err);
                if (isMounted) {
                    setError(localLabels.dbError);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchDayData();

        return () => {
            isMounted = false;
        };
    }, [id, dayId, lang]);

    const handleResetToOriginal = () => {
        if (originalData) {
            const confirmReset = window.confirm(localLabels.confirmReset);
            if (confirmReset) {
                setTitle(originalData.title);
                setMorning(originalData.morning);
                setAfternoon(originalData.afternoon);
                setEvening(originalData.evening);
                setTips(originalData.tips);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const updatedDayInfo = {
            id: dayId,
            dayNumber: parseInt(dayId),
            title,
            morning,
            afternoon,
            evening,
            tip_of_the_day: tips
        };

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`http://localhost:3001/api/trips/${id}/days/${dayId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    morning,
                    afternoon,
                    evening,
                    tip_of_the_day: tips
                })
            });

            if (response.ok) {
                const localSavedActs = JSON.parse(localStorage.getItem(`trip_activities_${id}`)) || {};
                localSavedActs[dayId] = updatedDayInfo;
                localStorage.setItem(`trip_activities_${id}`, JSON.stringify(localSavedActs));

                alert(localLabels.dbSaveSuccess);
                navigate(`/trips/${id}`);
            } else {
                throw new Error("Backend refuză salvarea.");
            }
        } catch (err) {
            console.error("Eroare la scrierea în SQL. Aplicăm fallback local:", err);

            const localSavedActs = JSON.parse(localStorage.getItem(`trip_activities_${id}`)) || {};
            localSavedActs[dayId] = updatedDayInfo;
            localStorage.setItem(`trip_activities_${id}`, JSON.stringify(localSavedActs));

            alert(localLabels.localSaveSuccess);
            navigate(`/trips/${id}`);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#fff' }}><h2>{t.LABELS?.LOADING || "Loading..."}</h2></div>;
    if (error) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: '#ff8a80' }}><h2>⚠️ {error}</h2></div>;

    return (
        <div
            className="app-canvas edit-day-page-container"
            style={{
                paddingTop: '80px',
                paddingBottom: '110px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                minHeight: '100vh',
                boxSizing: 'border-box'
            }}
        >
            <style>{`
                .edit-day-card {
                    width: calc(100% - 32px);
                    max-width: 750px;
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                    background: rgba(15, 23, 42, 0.85);
                    backdrop-filter: blur(12px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 24px;
                    box-sizing: border-box;
                    box-shadow: 0 15px 30px rgba(0,0,0,0.3);
                }

                .edit-header-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    padding-bottom: 15px;
                    gap: 12px;
                }

                .edit-actions-row {
                    display: flex;
                    gap: 12px;
                    margin-top: 10px;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    padding-top: 20px;
                }

                .edit-input-field, .edit-textarea-field {
                    width: 100%;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.15);
                    border-radius: 10px;
                    color: #fff;
                    padding: 12px;
                    font-size: 0.95rem;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color 0.2s ease;
                }

                .edit-input-field:focus, .edit-textarea-field:focus {
                    border-color: #14b8a6;
                }

                /* 🌟 REGULI RESPONSIVE PENTRU MOBIL */
                @media (max-width: 768px) {
                    .edit-day-page-container {
                        padding-top: 60px !important;
                        padding-bottom: 90px !important;
                    }

                    .edit-day-card {
                        width: calc(100% - 24px);
                        padding: 16px;
                        border-radius: 16px;
                    }

                    .edit-header-row {
                        flex-direction: column-reverse;
                        align-items: stretch;
                        gap: 10px;
                    }

                    .edit-header-row h2 {
                        font-size: 1.3rem !important;
                    }

                    .edit-actions-row {
                        flex-direction: column;
                        gap: 10px;
                    }

                    .edit-actions-row button {
                        width: 100% !important;
                        margin-left: 0 !important;
                        justify-content: center;
                    }

                    /* Ascundem bara socială pe mobil */
                    .side-social-bar {
                        display: none !important;
                    }
                }
            `}</style>

            <div className="edit-day-card">

                {/* Header Card */}
                <div className="edit-header-row">
                    <div>
                        <h2 style={{ fontSize: '1.5rem', color: '#fff', margin: 0, fontWeight: '700' }}>
                            {localLabels.editTitle} {dayId}
                        </h2>
                        <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: '4px 0 0 0' }}>
                            {localLabels.editSubtitle}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate(`/trips/${id}`)}
                        style={{
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: '#fff',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.82rem',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            alignSelf: 'flex-start'
                        }}
                    >
                        {localLabels.backBtn}
                    </button>
                </div>

                {/* Formular Editați */}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                    {/* Titlu Zi */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#94a3b8', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {localLabels.titleLabel}
                        </label>
                        <input
                            type="text"
                            className="edit-input-field"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* Morning */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#ffa000', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {localLabels.morningLabel}
                        </label>
                        <textarea
                            rows="3"
                            className="edit-textarea-field"
                            value={morning}
                            onChange={(e) => setMorning(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.72rem', color: '#64748b' }}>
                            {morning.length} {localLabels.charCount}
                        </span>
                    </div>

                    {/* Afternoon */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#00bcd4', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {localLabels.afternoonLabel}
                        </label>
                        <textarea
                            rows="3"
                            className="edit-textarea-field"
                            value={afternoon}
                            onChange={(e) => setAfternoon(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.72rem', color: '#64748b' }}>
                            {afternoon.length} {localLabels.charCount}
                        </span>
                    </div>

                    {/* Evening */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#c084fc', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {localLabels.eveningLabel}
                        </label>
                        <textarea
                            rows="3"
                            className="edit-textarea-field"
                            value={evening}
                            onChange={(e) => setEvening(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.72rem', color: '#64748b' }}>
                            {evening.length} {localLabels.charCount}
                        </span>
                    </div>

                    {/* Tips */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#14b8a6', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {localLabels.tipsLabel}
                        </label>
                        <textarea
                            rows="2"
                            className="edit-textarea-field"
                            value={tips}
                            onChange={(e) => setTips(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.72rem', color: '#64748b' }}>
                            {tips.length} {localLabels.charCount}
                        </span>
                    </div>

                    {/* Butoane de acțiune */}
                    <div className="edit-actions-row">
                        <button
                            type="submit"
                            style={{
                                background: '#14b8a6',
                                color: '#fff',
                                border: 'none',
                                height: '42px',
                                padding: '0 24px',
                                borderRadius: '8px',
                                fontWeight: '700',
                                fontSize: '0.88rem',
                                cursor: 'pointer'
                            }}
                        >
                            {localLabels.saveBtn}
                        </button>

                        <button
                            type="button"
                            onClick={handleResetToOriginal}
                            style={{
                                background: 'transparent',
                                border: '1px solid #dfc491',
                                color: '#dfc491',
                                height: '42px',
                                padding: '0 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '0.85rem',
                                fontWeight: '600'
                            }}
                        >
                            {localLabels.resetBtn}
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate(`/trips/${id}`)}
                            style={{
                                background: 'transparent',
                                border: '1px solid #ef4444',
                                color: '#ef4444',
                                height: '42px',
                                padding: '0 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                marginLeft: 'auto'
                            }}
                        >
                            {localLabels.cancelBtn}
                        </button>
                    </div>

                </form>
            </div>

            {/* Bara Social Media Fixată */}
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