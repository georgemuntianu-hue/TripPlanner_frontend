// Cale salvare: client/src/components/WeatherWidget.jsx
import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function WeatherWidget({ destination, startDate, endDate }) {
    const context = useLanguage();
    const lang = context ? context.lang : 'ro';

    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isTooFarInFuture, setIsTooFarInFuture] = useState(false);
    const scrollRef = useRef(null);

    const labels = {
        ro: {
            title: "PROGNOZĂ METEO",
            daysPlanned: "ZILE PLANIFICATE",
            slide: "👉 Glisează spre dreapta",
            day: "Ziua",
            loading: "Se încarcă prognoza meteo pentru",
            tooFarTitle: "ℹ️ Prognoză meteo indisponibilă momentan",
            tooFarMessage: "Datele călătoriei sunt prea departe în viitor. API-urile meteo oferă prognoze exacte doar cu 14 zile înainte.",
            recommendationsTitle: "💡 Recomandări generale de călătorie:",
            recommendationList: [
                "Verifică clima istorică/sezonieră a destinației înainte de a împacheta.",
                "Asigură-te că ai haine adecvate anotimpului (ex: protecție solară sau îmbrăcăminte impermeabilă).",
                "Revino pe această pagină cu 7-10 zile înainte de plecare pentru prognoza exactă în timp real!"
            ],
            conditions: {
                sunny: 'Însorit',
                partlyCloudy: 'Parțial înnorat',
                fog: 'Ceață',
                lightRain: 'Ploaie ușoară',
                snow: 'Ninsoare',
                heavyRain: 'Aversă de ploaie',
                thunderstorm: 'Furtună',
                variable: 'Variabil'
            }
        },
        en: {
            title: "WEATHER FORECAST",
            daysPlanned: "PLANNED DAYS",
            slide: "👉 Scroll right",
            day: "Day",
            loading: "Loading weather forecast for",
            tooFarTitle: "ℹ️ Weather forecast currently unavailable",
            tooFarMessage: "Your trip dates are too far in the future. Weather APIs only provide accurate forecasts up to 14 days in advance.",
            recommendationsTitle: "💡 General travel recommendations:",
            recommendationList: [
                "Check the destination's seasonal historical climate before packing.",
                "Ensure you bring season-appropriate clothing (e.g., sun protection or rain gear).",
                "Revisit this page 7-10 days before departure for real-time accurate weather forecast!"
            ],
            conditions: {
                sunny: 'Sunny',
                partlyCloudy: 'Partly Cloudy',
                fog: 'Foggy',
                lightRain: 'Light Rain',
                snow: 'Snow',
                heavyRain: 'Rain Showers',
                thunderstorm: 'Thunderstorm',
                variable: 'Variable'
            }
        }
    };

    const t = labels[lang] || labels.en;

    const getWeatherDetails = (code) => {
        const cond = t.conditions;
        if (code === 0) return { label: cond.sunny, icon: '☀️' };
        if (code >= 1 && code <= 3) return { label: cond.partlyCloudy, icon: '⛅' };
        if (code >= 45 && code <= 48) return { label: cond.fog, icon: '🌫️' };
        if (code >= 51 && code <= 67) return { label: cond.lightRain, icon: '🌦️' };
        if (code >= 71 && code <= 77) return { label: cond.snow, icon: '❄️' };
        if (code >= 80 && code <= 82) return { label: cond.heavyRain, icon: '🌧️' };
        if (code >= 95) return { label: cond.thunderstorm, icon: '🌩️' };
        return { label: cond.variable, icon: '🌤️' };
    };

    useEffect(() => {
        const fetchWeather = async () => {
            if (!destination) return;
            setLoading(true);
            setIsTooFarInFuture(false);

            try {
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                let tripStart = new Date(startDate);
                let tripEnd = new Date(endDate);

                if (isNaN(tripStart) || isNaN(tripEnd)) {
                    tripStart = new Date();
                    tripEnd = new Date();
                }

                // Calculăm câte zile sunt de azi până la startul călătoriei
                const daysUntilStart = Math.ceil((tripStart - today) / (1000 * 60 * 60 * 24));

                // Dacă startul călătoriei este la mai mult de 14 zile distanță, afișăm mesajul informativ
                if (daysUntilStart > 14) {
                    setIsTooFarInFuture(true);
                    setLoading(false);
                    return;
                }

                // Formatare YYYY-MM-DD
                const formatDate = (d) => d.toISOString().split('T')[0];
                const startDateStr = formatDate(tripStart < today ? today : tripStart);
                const endDateStr = formatDate(tripEnd);

                // 1. Preluare coordonate oraș
                const geoRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(destination)}&limit=1`);
                if (!geoRes.ok) throw new Error("Geocoding failed");

                const geoData = await geoRes.json();
                if (!geoData.features || geoData.features.length === 0) throw new Error("Location not found");

                const [lon, lat] = geoData.features[0].geometry.coordinates;

                // 2. Apelăm Open-Meteo cu start_date și end_date specifice
                const weatherRes = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&start_date=${startDateStr}&end_date=${endDateStr}&timezone=auto`
                );

                if (weatherRes.ok) {
                    const data = await weatherRes.json();
                    if (data.daily && data.daily.time && data.daily.time.length > 0) {
                        setWeatherData(data.daily);
                    } else {
                        setIsTooFarInFuture(true);
                    }
                } else {
                    setIsTooFarInFuture(true);
                }
            } catch (err) {
                console.warn("Weather fetch notice:", err);
                setIsTooFarInFuture(true);
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, [destination, startDate, endDate]);

    const handleWheelScroll = (e) => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft += e.deltaY;
        }
    };

    if (loading) {
        return (
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '15px 20px', borderRadius: '16px', color: '#cbd5e1', marginBottom: '25px' }}>
                ⛅ {t.loading} {destination}...
            </div>
        );
    }

    // Afișare Mesaj + Recomandări când călătoria este prea departe în viitor
    if (isTooFarInFuture) {
        return (
            <div style={{
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '30px',
                boxSizing: 'border-box'
            }}>
                <h3 style={{ margin: '0 0 10px 0', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.4rem', letterSpacing: '0.08em', color: '#f59e0b', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {t.tooFarTitle}
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.92rem', margin: '0 0 18px 0', lineHeight: '1.5' }}>
                    {t.tooFarMessage}
                </p>

                <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <strong style={{ color: '#00adb5', fontSize: '0.88rem', display: 'block', marginBottom: '10px' }}>
                        {t.recommendationsTitle}
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: '20px', color: '#94a3b8', fontSize: '0.85rem', lineHeight: '1.6' }}>
                        {t.recommendationList.map((item, idx) => (
                            <li key={idx} style={{ marginBottom: '4px' }}>{item}</li>
                        ))}
                    </ul>
                </div>
            </div>
        );
    }

    if (!weatherData || !weatherData.time || weatherData.time.length === 0) return null;

    return (
        <div style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '30px',
            boxSizing: 'border-box'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3 style={{ margin: 0, fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.08em', color: '#fff', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🌤️ {t.title} ({weatherData.time.length} {t.daysPlanned}) - {destination}
                </h3>
                {weatherData.time.length > 5 && (
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '500' }}>
                        {t.slide}
                    </span>
                )}
            </div>

            <div
                ref={scrollRef}
                onWheel={handleWheelScroll}
                style={{
                    display: 'flex',
                    gap: '12px',
                    overflowX: 'auto',
                    paddingBottom: '10px',
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#00adb5 rgba(255,255,255,0.05)'
                }}
            >
                {weatherData.time.map((dateStr, idx) => {
                    const maxTemp = Math.round(weatherData.temperature_2m_max[idx]);
                    const minTemp = Math.round(weatherData.temperature_2m_min[idx]);
                    const code = weatherData.weathercode[idx];
                    const details = getWeatherDetails(code);

                    const dateObj = new Date(dateStr);
                    const dayName = dateObj.toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-US', { weekday: 'short', day: 'numeric', month: 'numeric' });

                    return (
                        <div
                            key={idx}
                            style={{
                                minWidth: '110px',
                                background: 'rgba(255, 255, 255, 0.06)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                padding: '12px 10px',
                                textAlign: 'center',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '4px',
                                flexShrink: 0,
                                transition: 'transform 0.2s, background 0.2s'
                            }}
                        >
                            <span style={{ fontSize: '0.78rem', color: '#00adb5', fontWeight: 'bold' }}>
                                {t.day} {idx + 1}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'capitalize' }}>
                                {dayName}
                            </span>
                            <span style={{ fontSize: '1.8rem', margin: '4px 0' }} title={details.label}>
                                {details.icon}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', margin: '-2px 0 2px 0', whiteSpace: 'nowrap' }}>
                                {details.label}
                            </span>
                            <span style={{ fontSize: '0.92rem', color: '#fff', fontWeight: 'bold' }}>
                                {maxTemp}°C
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                {minTemp}°C
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}