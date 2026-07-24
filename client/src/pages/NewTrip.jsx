import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTrip } from '../api/trips';
import { useLanguage } from '../context/LanguageContext';
import { TEXTS } from '../constants/texts';

export default function NewTrip() {
    const navigate = useNavigate();
    const { lang } = useLanguage();
    const t = TEXTS[lang] || TEXTS.ro;

    const [step, setStep] = useState(1);
    const [tripData, setTripData] = useState({
        destination: '',
        start_date: '',
        end_date: '',
        budget: ''
    });
    const [prefs, setPrefs] = useState({
        likes: [],
        avoids: [],
        style: 'Relaxed'
    });

    const [validationError, setValidationError] = useState('');
    const [loading, setLoading] = useState(false);

    const popularDestinations = ['Paris', 'Londra', 'Roma', 'Barcelona', 'Tokyo'];

    const likeOptions = lang === 'ro'
        ? ['Muzee', 'Natură', 'Restaurante', 'Cumpărături', 'Viață de noapte', 'Plajă', 'Aventură', 'Istorie']
        : ['Museums', 'Nature', 'Restaurants', 'Shopping', 'Nightlife', 'Beach', 'Adventure', 'History'];

    const avoidOptions = lang === 'ro'
        ? ['Mulțimi', 'Zboruri lungi', 'Prețuri mari', 'Zone zgomotoase']
        : ['Crowds', 'Long flights', 'High prices', 'Noisy areas'];

    const styleOptions = ['Relaxed', 'Active', 'Cultural', 'Luxury', 'Budget'];

    const localLabels = {
        ro: {
            title: "Planifică o Călătorie Nouă",
            step1: "Detalii Călătorie",
            step2: "Preferințe",
            destinationLabel: "Unde vrei să mergi? *",
            destinationPlaceholder: "Introduceți orașul sau țara",
            startDateLabel: "Data plecării *",
            endDateLabel: "Data întoarcerii *",
            budgetLabel: "Buget estimat (€)",
            budgetPlaceholder: "Ex: 1000",
            duration: "Durata selectată:",
            maxDaysAlert: "(Maximul admis este de 14 zile!)",
            nextBtn: "Continuă la Preferințe →",
            backBtn: "← Înapoi",
            submitBtn: "✨ Planifică Călătoria",
            submittingBtn: "Se creează...",
            likesTitle: "Ce îți place să experimentezi? (Selecție multiplă)",
            avoidsTitle: "Ce vrei să eviți în timpul călătoriei?",
            styleTitle: "Stil de călătorie",
            errors: {
                destRequired: "Destinația este obligatorie!",
                datesRequired: "Ambele date (plecare și întoarcere) sunt obligatorii!",
                invalidDates: "Data de întoarcere nu poate fi înainte de data de plecare!",
                maxDays: "Călătoria nu poate depăși 14 zile!"
            }
        },
        en: {
            title: "Plan a New Trip",
            step1: "Trip Details",
            step2: "Preferences",
            destinationLabel: "Where do you want to go? *",
            destinationPlaceholder: "Enter city or country",
            startDateLabel: "Departure Date *",
            endDateLabel: "Return Date *",
            budgetLabel: "Estimated Budget (€)",
            budgetPlaceholder: "e.g. 1000",
            duration: "Selected duration:",
            maxDaysAlert: "(Maximum allowed is 14 days!)",
            nextBtn: "Continue to Preferences →",
            backBtn: "← Back",
            submitBtn: "✨ Plan the Trip",
            submittingBtn: "Creating...",
            likesTitle: "What do you like to experience? (Multiple choice)",
            avoidsTitle: "What do you want to avoid during the trip?",
            styleTitle: "Travel Style",
            errors: {
                destRequired: "Destination is required!",
                datesRequired: "Both dates (departure and return) are required!",
                invalidDates: "Return date cannot be before departure date!",
                maxDays: "The trip cannot exceed 14 days!"
            }
        }
    }[lang] || { ro: {} };

    const calculateDays = () => {
        if (!tripData.start_date || !tripData.end_date) return 0;
        const start = new Date(tripData.start_date);
        const end = new Date(tripData.end_date);
        const diffTime = end - start;
        if (diffTime < 0) return 0;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    };

    const daysCount = calculateDays();

    const handleNextStep = () => {
        setValidationError('');
        if (!tripData.destination.trim()) return setValidationError(localLabels.errors.destRequired);
        if (!tripData.start_date || !tripData.end_date) return setValidationError(localLabels.errors.datesRequired);
        if (new Date(tripData.end_date) < new Date(tripData.start_date)) return setValidationError(localLabels.errors.invalidDates);
        if (daysCount > 14) return setValidationError(localLabels.errors.maxDays);
        setStep(2);
    };

    const handleCheckboxChange = (category, value) => {
        setPrefs(prev => {
            const currentList = prev[category];
            const updatedList = currentList.includes(value)
                ? currentList.filter(item => item !== value)
                : [...currentList, value];
            return { ...prev, [category]: updatedList };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');
        setLoading(true);

        const payload = {
            destination: tripData.destination.trim(),
            start_date: tripData.start_date,
            end_date: tripData.end_date,
            budget: Number(tripData.budget) || 0,
            preferences: {
                likes: prefs.likes,
                avoids: prefs.avoids,
                style: prefs.style
            },
            prefs: {
                likes: prefs.likes,
                avoids: prefs.avoids,
                style: prefs.style
            }
        };

        try {
            const resData = await createTrip(payload);
            const finalId = resData?.id || resData?.insertId;

            if (finalId) {
                navigate(`/trips/${finalId}`);
            } else {
                const noIdMsg = 'Călătoria a fost salvată, dar redirecționarea a eșuat. Mergi la Dashboard.';
                setValidationError(noIdMsg);
                setTimeout(() => navigate('/dashboard'), 1500);
            }
        } catch (err) {
            console.error("Eroare la crearea călătoriei:", err);
            setValidationError(err.message || 'Eroare la crearea călătoriei.');
        } finally {
            setLoading(false);
        }
    };

    const getStepClass = (stepNumber) => {
        if (step === stepNumber) return { background: '#00adb5', color: '#fff', border: '2px solid #00adb5' };
        if (step > stepNumber) return { background: '#4caf50', color: '#fff', border: '2px solid #4caf50' };
        return { background: 'rgba(255,255,255,0.15)', color: '#cbd5e1', border: '2px solid rgba(255,255,255,0.3)' };
    };

    return (
        <div className="app-canvas" style={{ paddingTop: '100px', paddingBottom: '120px', alignItems: 'center', justifyContent: 'flex-start', position: 'relative', minHeight: '100vh', boxSizing: 'border-box' }}>

            <style>{`
                @media (max-width: 768px) {
                    .side-social-bar {
                        display: none !important;
                    }
                    .main-travel-title-newtrip {
                        font-size: 2.5rem !important;
                    }
                    .form-grid-2col {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

            {/* 🌟 TITLU CU CONTRAST MAXIM */}
            <div style={{ textAlign: 'center', marginBottom: '20px', padding: '0 20px', position: 'relative', width: '100%' }}>
                <h1 className="main-travel-title main-travel-title-newtrip" style={{
                    fontSize: '3.8rem',
                    marginBottom: '12px',
                    color: '#ffffff',
                    fontWeight: '900',
                    letterSpacing: '2px',
                    textShadow: '0 4px 12px rgba(0, 0, 0, 0.85)'
                }}>
                    {lang === 'ro' ? "PLANIFICARE" : "PLANNING"}
                </h1>

                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    style={{
                        background: 'rgba(15, 23, 42, 0.65)',
                        backdropFilter: 'blur(6px)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        color: '#fff',
                        padding: '8px 22px',
                        borderRadius: '30px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                    }}
                >
                    {t.BUTTONS?.BACK_DASHBOARD || "⬅️ Dashboard"}
                </button>
            </div>

            {/* 🌟 BARA PĂȘILOR CU FONT LIZIBIL */}
            <div style={{
                display: 'flex',
                justify: 'center',
                alignItems: 'center',
                gap: '15px',
                marginBottom: '25px',
                width: '90%',
                maxWidth: '500px',
                background: 'rgba(15, 23, 42, 0.55)',
                padding: '10px 20px',
                borderRadius: '30px',
                backdropFilter: 'blur(6px)',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ ...getStepClass(1), width: '30px', height: '30px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        {step > 1 ? '✓' : '1'}
                    </div>
                    <span style={{ fontWeight: '700', color: step === 1 ? '#00adb5' : '#e2e8f0', fontSize: '0.9rem', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                        {localLabels.step1}
                    </span>
                </div>

                <div style={{ width: '40px', height: '2px', background: step > 1 ? '#4caf50' : 'rgba(255,255,255,0.3)' }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ ...getStepClass(2), width: '30px', height: '30px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        2
                    </div>
                    <span style={{ fontWeight: '700', color: step === 2 ? '#00adb5' : '#e2e8f0', fontSize: '0.9rem', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                        {localLabels.step2}
                    </span>
                </div>
            </div>

            {validationError && (
                <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.25)', border: '1px solid #ef4444', borderRadius: '12px', color: '#fca5a5', marginBottom: '20px', fontSize: '0.9rem', width: '90%', maxWidth: '600px', textAlign: 'center', fontWeight: 'bold' }}>
                    ⚠️ {validationError}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ width: '90%', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {step === 1 && (
                    <div className="form-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', boxSizing: 'border-box', background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '20px', padding: '24px' }}>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {localLabels.destinationLabel}
                            </label>
                            <input
                                type="text"
                                value={tripData.destination}
                                onChange={(e) => setTripData({ ...tripData, destination: e.target.value })}
                                placeholder={localLabels.destinationPlaceholder}
                                style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                            />

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                                {popularDestinations.map((dest) => (
                                    <button
                                        key={dest}
                                        type="button"
                                        onClick={() => setTripData({ ...tripData, destination: dest })}
                                        style={{
                                            padding: '6px 14px',
                                            borderRadius: '20px',
                                            border: '1px solid #00adb5',
                                            background: tripData.destination === dest ? '#00adb5' : 'rgba(255,255,255,0.05)',
                                            color: '#fff',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                            fontWeight: '600'
                                        }}
                                    >
                                        {dest}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    {localLabels.startDateLabel}
                                </label>
                                <input
                                    type="date"
                                    value={tripData.start_date}
                                    onChange={(e) => setTripData({ ...tripData, start_date: e.target.value })}
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                                />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    {localLabels.endDateLabel}
                                </label>
                                <input
                                    type="date"
                                    value={tripData.end_date}
                                    onChange={(e) => setTripData({ ...tripData, end_date: e.target.value })}
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                                />
                            </div>
                        </div>

                        {daysCount > 0 && (
                            <div style={{ fontSize: '0.9rem', color: daysCount > 14 ? '#ff8a80' : '#2dd4bf', fontWeight: 'bold', background: 'rgba(255,255,255,0.06)', padding: '10px 15px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                📅 {localLabels.duration} {daysCount} {daysCount === 1 ? 'zi' : 'zile'} {daysCount > 14 && <span style={{ color: '#ff8a80', display: 'block', marginTop: '4px', fontSize: '0.8rem' }}>{localLabels.maxDaysAlert}</span>}
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {localLabels.budgetLabel}
                            </label>
                            <input
                                type="number"
                                value={tripData.budget}
                                onChange={(e) => setTripData({ ...tripData, budget: e.target.value })}
                                placeholder={localLabels.budgetPlaceholder}
                                style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                            />
                        </div>

                        <button type="button" onClick={handleNextStep} className="search-submit-btn" style={{ width: '100%', height: '48px', background: '#00adb5', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '0.95rem', cursor: 'pointer', marginTop: '10px' }}>
                            {localLabels.nextBtn}
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="form-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', boxSizing: 'border-box', background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '20px', padding: '24px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '12px', fontWeight: '700', color: '#fff', fontSize: '0.95rem' }}>{localLabels.likesTitle}</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {likeOptions.map((option) => (
                                    <label key={option} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '10px' }}>
                                        <input type="checkbox" checked={prefs.likes.includes(option)} onChange={() => handleCheckboxChange('likes', option)} style={{ cursor: 'pointer', width: '16px', height: '16px' }} />
                                        <span style={{ fontSize: '0.88rem', color: '#e2e8f0', fontWeight: '500' }}>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '12px', fontWeight: '700', color: '#fff', fontSize: '0.95rem' }}>{localLabels.avoidsTitle}</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {avoidOptions.map((option) => (
                                    <label key={option} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '10px' }}>
                                        <input type="checkbox" checked={prefs.avoids.includes(option)} onChange={() => handleCheckboxChange('avoids', option)} style={{ cursor: 'pointer', width: '16px', height: '16px' }} />
                                        <span style={{ fontSize: '0.88rem', color: '#e2e8f0', fontWeight: '500' }}>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '12px', fontWeight: '700', color: '#fff', fontSize: '0.95rem' }}>{localLabels.styleTitle}</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {styleOptions.map((style) => (
                                    <label key={style} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: prefs.style === style ? 'rgba(229, 169, 82, 0.2)' : 'rgba(255,255,255,0.05)', border: prefs.style === style ? '1px solid #e5a952' : '1px solid rgba(255,255,255,0.1)', padding: '10px 18px', borderRadius: '30px' }}>
                                        <input type="radio" name="travelStyle" value={style} checked={prefs.style === style} onChange={() => setPrefs({ ...prefs, style })} style={{ cursor: 'pointer' }} />
                                        <span style={{ fontSize: '0.88rem', fontWeight: prefs.style === style ? '700' : '500', color: prefs.style === style ? '#f59e0b' : '#e2e8f0' }}>{style}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
                            <button type="button" onClick={() => setStep(1)} style={{ flex: 1, height: '45px', background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
                                {localLabels.backBtn}
                            </button>

                            <button type="submit" disabled={loading} className="search-submit-btn" style={{ flex: 2, height: '45px', background: '#00adb5', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}>
                                {loading ? localLabels.submittingBtn : localLabels.submitBtn}
                            </button>
                        </div>
                    </div>
                )}
            </form>

            {/* Bara Social Media Fixată */}
            <div className="side-social-bar" style={{ position: 'fixed', right: '0px', top: '50%', transform: 'translateY(-50%)', zIndex: 999999 }}>
                <a href="https://facebook.com" target="_blank" rel="noreferrer">𝕗</a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer">📷</a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer">🐦</a>
            </div>
        </div>
    );
}