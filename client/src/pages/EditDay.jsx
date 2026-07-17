// Cale salvare: client/src/pages/EditDay.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrip } from '../api/trips';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function EditDay() {
    const { id, dayId: urlDayId } = useParams();
    const dayId = urlDayId || "1";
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

    // Traduceri rapide pentru componentele specifice acestei pagini - ACUM STRICT LOCALIZATE
    const localLabels = {
        ro: {
            backBtn: "← Înapoi la Călătorie",
            editTitle: "✏️ Editează Activitățile — Ziua",
            editSubtitle: "Modificările vor fi stocate persistent.",
            titleLabel: "Titlu Zi",
            morningLabel: "🌅 Activități de Dimineață",
            afternoonLabel: "☀️ Activități de După-amiază",
            eveningLabel: "🌙 Activități de Seară",
            tipsLabel: "💡 Recomandarea Zilei / Sfaturi",
            charCount: "caractere",
            saveBtn: "Salvează Modificările",
            resetBtn: "🔄 Resetează la original (AI)",
            cancelBtn: "Anulează",
            confirmReset: "Sigur vrei să resetezi câmpurile la valorile originale?",
            dbError: "Eroare la încărcarea datelor din baza de date.",
            missingIdError: "ID-ul călătoriei lipsește din URL.",
            noServerData: "Nu s-au putut prelua datele de la server.",
            dbSaveSuccess: "💾 Modificările au fost salvate cu succes în baza de date MySQL!",
            localSaveSuccess: "💾 Salvat local cu succes! (Serverul a dat o eroare, dar datele au fost reținute în browser)",
            defaultMorning: "Mic dejun la hotel.",
            defaultAfternoon: "Vizitare obiective.",
            defaultEvening: "Cină tradițională.",
            defaultTips: "Urmează programul planificat!",
            defaultTitle: "Explorare locală"
        },
        en: {
            backBtn: "← Back to Trip",
            editTitle: "✏️ Edit Activities — Day",
            editSubtitle: "Changes will be saved persistently.",
            titleLabel: "Day Title",
            morningLabel: "🌅 Morning Activities",
            afternoonLabel: "☀️ Afternoon Activities",
            eveningLabel: "🌙 Evening Activities",
            tipsLabel: "💡 Tip of the Day / Tips",
            charCount: "characters",
            saveBtn: "Save Changes",
            resetBtn: "🔄 Reset to Original AI",
            cancelBtn: "Cancel",
            confirmReset: "Are you sure you want to reset the fields to the original values?",
            dbError: "Error loading data from the database.",
            missingIdError: "Trip ID is missing from the URL.",
            noServerData: "Could not retrieve data from the server.",
            dbSaveSuccess: "💾 Changes saved successfully to the MySQL database!",
            localSaveSuccess: "💾 Saved locally! (The server returned an error, but data was stored in your browser)",
            defaultMorning: "Breakfast at the hotel.",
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

                // Încercăm prima dată să vedem dacă avem o salvare locală de urgență pentru această zi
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

                // Dacă nu avem date locale, căutăm în vectorul venit din DB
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

        // Structura pe care o salvăm local în caz că serverul dă eroare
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

            // Trimitem update-ul către backend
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
                // Salvăm și local ca să fim siguri că datele se mențin la refresh instant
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

            // 🔥 TRUC DE URGENȚĂ: Dacă crapă baza de date, salvăm în localStorage!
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
            className="app-canvas"
            style={{
                paddingTop: '140px',
                paddingBottom: '120px', // Spatiu de protectie pentru footer
                alignItems: 'center',
                justifyContent: 'flex-start',
                position: 'relative',  // Fixeaza footer-ul in relatie cu acest div
                minHeight: '100vh',     // Impinge footer-ul complet la fundul ecranului
                boxSizing: 'border-box'
            }}
        >
            <div className="form-card" style={{ width: '90%', maxWidth: '750px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '15px', marginBottom: '5px' }}>
                    <div>
                        <h2 style={{ fontSize: '1.6rem', color: '#fff', textTransform: 'none', letterSpacing: 'normal', fontFamily: 'inherit' }}>
                            {localLabels.editTitle} {dayId}
                        </h2>
                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>{localLabels.editSubtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate(`/trips/${id}`)}
                        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}
                    >
                        {localLabels.backBtn}
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{localLabels.titleLabel}</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* Morning */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#ffa000', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{localLabels.morningLabel}</label>
                        <textarea
                            rows="3"
                            value={morning}
                            onChange={(e) => setMorning(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{morning.length} {localLabels.charCount}</span>
                    </div>

                    {/* Afternoon */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#00bcd4', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{localLabels.afternoonLabel}</label>
                        <textarea
                            rows="3"
                            value={afternoon}
                            onChange={(e) => setAfternoon(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{afternoon.length} {localLabels.charCount}</span>
                    </div>

                    {/* Evening */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#9c27b0', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{localLabels.eveningLabel}</label>
                        <textarea
                            rows="3"
                            value={evening}
                            onChange={(e) => setEvening(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{evening.length} {localLabels.charCount}</span>
                    </div>

                    {/* Tips */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontWeight: '600', color: '#14b8a6', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{localLabels.tipsLabel}</label>
                        <textarea
                            rows="2"
                            value={tips}
                            onChange={(e) => setTips(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{tips.length} {localLabels.charCount}</span>
                    </div>

                    {/* Butoane de control */}
                    <div style={{ display: 'flex', gap: '15px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                        <button type="submit" className="search-submit-btn" style={{ height: '45px', padding: '0 30px' }}>
                            {localLabels.saveBtn}
                        </button>

                        <button
                            type="button"
                            onClick={handleResetToOriginal}
                            style={{ background: 'transparent', border: '1px solid #dfc491', color: '#dfc491', padding: '0 20px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold', transition: 'all 0.2s' }}
                        >
                            {localLabels.resetBtn}
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate(`/trips/${id}`)}
                            style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '0 20px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold', marginLeft: 'auto', transition: 'all 0.2s' }}
                        >
                            {localLabels.cancelBtn}
                        </button>
                    </div>

                </form>
            </div>

            {/* Float Social Media */}
            <div className="side-social-bar">
                <a href="https://facebook.com" target="_blank" rel="noreferrer">𝕗</a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer">📷</a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer">🐦</a>
            </div>

            {/* Componenta Footer blocată constant pe fundul paginii */}
            <footer
                className="app-footer"
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    boxSizing: 'border-box'
                }}
            >
                <div>© 2026 TripPlanner. Toate drepturile rezervate.</div>
                <div>
                    Ai nevoie de ajutor?
                    <a
                        href="https://mail.google.com/mail/?view=cm&fs=1&to=contact@travelplanner.ro&su=Ajutor%20TravelPlanner&body=Salut,%20am%20nevoie%20de%20ajutor%20cu%20aplicatia."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link"
                        style={{ marginLeft: '10px' }}
                    >
                        📧 Trimite email
                    </a>
                </div>
            </footer>
        </div>
    );
}