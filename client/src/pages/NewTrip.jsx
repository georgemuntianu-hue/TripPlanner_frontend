import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTrip } from '../api/trips';

export default function NewTrip() {
    const navigate = useNavigate();

    // PASUL 1: Structura stării formularului
    const [step, setStep] = useState(1); // 1 sau 2
    const [tripData, setTripData] = useState({
        destination: '',
        start_date: '',
        end_date: '',
        budget: ''
    });
    const [prefs, setPrefs] = useState({
        likes: [],
        avoids: [],
        style: 'Relaxed' // default style
    });

    const [validationError, setValidationError] = useState('');
    const [loading, setLoading] = useState(false);

    // Sugestii de destinații populare (Pasul 1)
    const popularDestinations = ['Paris', 'Londra', 'Roma', 'Barcelona', 'Tokyo'];

    // Opțiuni pentru Pasul 2 (8 likes, 4 avoids, 5 styles)
    const likeOptions = ['Muzee', 'Natură', 'Restaurante', 'Cumpărături', 'Viață de noapte', 'Plajă', 'Aventură', 'Istorie'];
    const avoidOptions = ['Mulțimi', 'Zboruri lungi', 'Prețuri mari', 'Zone zgomotoase'];
    const styleOptions = ['Relaxed', 'Active', 'Cultural', 'Luxury', 'Budget'];

    // Calculare dinamică a numărului de zile (Hint dinamic)
    const calculateDays = () => {
        if (!tripData.start_date || !tripData.end_date) return 0;
        const start = new Date(tripData.start_date);
        const end = new Date(tripData.end_date);
        const diffTime = end - start;
        if (diffTime < 0) return 0;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusiv ziua de start
        return diffDays;
    };

    const daysCount = calculateDays();

    // PASUL 3: Validarea înainte de a trece la Pasul 2
    const handleNextStep = () => {
        setValidationError('');

        if (!tripData.destination.trim()) {
            setValidationError('Destinația este obligatorie!');
            return;
        }
        if (!tripData.start_date || !tripData.end_date) {
            setValidationError('Ambele date (plecare și întoarcere) sunt obligatorii!');
            return;
        }

        const start = new Date(tripData.start_date);
        const end = new Date(tripData.end_date);

        if (end < start) {
            setValidationError('Data de întoarcere nu poate fi înainte de data de plecare!');
            return;
        }

        if (daysCount > 14) {
            setValidationError('Călătoria nu poate depăși maxim 14 zile!');
            return;
        }

        setStep(2);
    };

    // Gestionare Checkbox-uri (likes & avoids)
    const handleCheckboxChange = (category, value) => {
        setPrefs(prev => {
            const currentList = prev[category];
            const updatedList = currentList.includes(value)
                ? currentList.filter(item => item !== value)
                : [...currentList, value];
            return { ...prev, [category]: updatedList };
        });
    };

    // PASUL 6: La submit creăm trip-ul și navigăm la /trips/:id
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setValidationError('');

        // Structurăm payload-ul pentru a include preferințele în body ca JSON
        const payload = {
            ...tripData,
            budget: Number(tripData.budget) || 0,
            // Construim array-ul de zile pentru a evita erorile de map ulterioare
            days: Array.from({ length: daysCount }, (_, i) => ({
                dayNumber: i + 1,
                activities: []
            })),
            prefs: {
                likes: prefs.likes,
                avoids: prefs.avoids,
                style: prefs.style
            }
        };

        try {
            const newTrip = await createTrip(payload);
            const tripId = newTrip._id || newTrip.id;
            if (tripId) {
                navigate(`/trips/${tripId}`);
            } else {
                throw new Error("Nu s-a putut obține ID-ul călătoriei create.");
            }
        } catch (err) {
            console.error(err);
            setValidationError(err.message || 'Eroare la crearea călătoriei.');
        } finally {
            setLoading(false);
        }
    };

    // Stiluri dinamice pentru Stepper (Pasul 5: active/done/idle)
    const getStepClass = (stepNumber) => {
        if (step === stepNumber) return { background: '#00adb5', color: '#fff', border: '2px solid #00adb5' }; // active
        if (step > stepNumber) return { background: '#4caf50', color: '#fff', border: '2px solid #4caf50' }; // done
        return { background: 'rgba(255,255,255,0.08)', color: '#888', border: '2px solid rgba(255,255,255,0.2)' }; // idle
    };

    return (
        <div style={{ padding: '24px', maxWidth: '600px', margin: '40px auto', color: '#fff', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>

            {/* PASUL 5: Step Indicator vizual */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ ...getStepClass(1), width: '30px', height: '30px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        {step > 1 ? '✓' : '1'}
                    </div>
                    <span style={{ fontWeight: step === 1 ? 'bold' : 'normal', color: step === 1 ? '#00adb5' : '#888' }}>Detalii Călătorie</span>
                </div>
                <div style={{ width: '50px', height: '2px', background: step > 1 ? '#4caf50' : 'rgba(255,255,255,0.2)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ ...getStepClass(2), width: '30px', height: '30px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        2
                    </div>
                    <span style={{ fontWeight: step === 2 ? 'bold' : 'normal', color: step === 2 ? '#00adb5' : '#888' }}>Preferințe</span>
                </div>
            </div>

            {/* Mesaj de eroare de validare */}
            {validationError && (
                <div style={{ padding: '12px', background: 'rgba(255, 138, 128, 0.15)', border: '1px solid #ff8a80', borderRadius: '8px', color: '#ff8a80', marginBottom: '20px', fontSize: '0.9rem' }}>
                    ⚠️ {validationError}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* PASUL 2: Implementare Pasul 1 */}
                {step === 1 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Unde vrei să mergi? *</label>
                            <input
                                type="text"
                                value={tripData.destination}
                                onChange={(e) => setTripData({ ...tripData, destination: e.target.value })}
                                placeholder="Introduceți orașul sau țara"
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', boxSizing: 'border-box' }}
                            />
                            {/* Chip-uri sugestii destinații populare */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                                {popularDestinations.map((dest) => (
                                    <button
                                        key={dest}
                                        type="button"
                                        onClick={() => setTripData({ ...tripData, destination: dest })}
                                        style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #00adb5', background: tripData.destination === dest ? '#00adb5' : 'transparent', color: '#fff', cursor: 'pointer', fontSize: '0.8rem' }}
                                    >
                                        {dest}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Data plecării *</label>
                                <input
                                    type="date"
                                    value={tripData.start_date}
                                    onChange={(e) => setTripData({ ...tripData, start_date: e.target.value })}
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Data întoarcerii *</label>
                                <input
                                    type="date"
                                    value={tripData.end_date}
                                    onChange={(e) => setTripData({ ...tripData, end_date: e.target.value })}
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', boxSizing: 'border-box' }}
                                />
                            </div>
                        </div>

                        {/* Hint dinamic cu numărul de zile */}
                        {daysCount > 0 && (
                            <div style={{ fontSize: '0.9rem', color: daysCount > 14 ? '#ff8a80' : '#4caf50', fontWeight: 'bold' }}>
                                📅 Durata selectată: {daysCount} {daysCount === 1 ? 'zi' : 'zile'} {daysCount > 14 && '(Maximul admis este de 14 zile!)'}
                            </div>
                        )}

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Buget estimat (€)</label>
                            <input
                                type="number"
                                value={tripData.budget}
                                onChange={(e) => setTripData({ ...tripData, budget: e.target.value })}
                                placeholder="Ex: 1000"
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', boxSizing: 'border-box' }}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleNextStep}
                            style={{ width: '100%', padding: '14px', marginTop: '10px', background: '#00adb5', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                            Continuă la Preferințe →
                        </button>
                    </div>
                )}

                {/* PASUL 4: Implementare Pasul 2 (preferințe likes, avoids și travel style) */}
                {step === 2 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* Likes (8 opțiuni) */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Ce îți place să experimentezi? (Selecție multiplă)</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {likeOptions.map((option) => (
                                    <label key={option} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '6px' }}>
                                        <input
                                            type="checkbox"
                                            checked={prefs.likes.includes(option)}
                                            onChange={() => handleCheckboxChange('likes', option)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                        <span style={{ fontSize: '0.9rem' }}>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Avoids (4 opțiuni) */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Ce vrei să eviți pe parcursul călătoriei?</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {avoidOptions.map((option) => (
                                    <label key={option} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '6px' }}>
                                        <input
                                            type="checkbox"
                                            checked={prefs.avoids.includes(option)}
                                            onChange={() => handleCheckboxChange('avoids', option)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                        <span style={{ fontSize: '0.9rem' }}>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Radio buttons pentru stilul de călătorie (5 opțiuni) */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Stil de călătorie</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {styleOptions.map((style) => (
                                    <label key={style} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', background: prefs.style === style ? 'rgba(0, 173, 181, 0.2)' : 'rgba(255,255,255,0.05)', border: prefs.style === style ? '1px solid #00adb5' : '1px solid transparent', padding: '10px 15px', borderRadius: '20px' }}>
                                        <input
                                            type="radio"
                                            name="travelStyle"
                                            value={style}
                                            checked={prefs.style === style}
                                            onChange={() => setPrefs({ ...prefs, style })}
                                            style={{ cursor: 'pointer' }}
                                        />
                                        <span style={{ fontSize: '0.9rem' }}>{style}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Butoane acțiune de la baza pasului 2 */}
                        <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                style={{ flex: 1, padding: '14px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                                ← Înapoi
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{ flex: 2, padding: '14px', background: '#4caf50', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
                            >
                                {loading ? 'Se creează...' : '✨ Planifică Călătoria'}
                            </button>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
}