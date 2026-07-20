// Cale salvare: client/src/components/WeatherWidget.jsx
import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function WeatherWidget({ destination, startDate, endDate }) {
    const context = useLanguage();
    const lang = context ? context.lang : 'ro';

    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef(null);

    // Dicționar de traduceri pentru componentele widget-ului
    const labels = {
        ro: {
            title: "PROGNOZĂ METEO",
            daysPlanned: "ZILE PLANIFICATE",
            slide: "👉 Glisează spre dreapta",
            day: "Ziua",
            loading: "Se încarcă prognoza meteo pentru",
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

    // Helper pentru starea vremii (Coduri WMO de la Open-Meteo)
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

            try {
                // 1. Coordonatele orașului
                const geoRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(destination)}&limit=1`);
                if (!geoRes.ok) return;

                const geoData = await geoRes.json();
                if (!geoData.features || geoData.features.length === 0) return;

                const [lon, lat] = geoData.features[0].geometry.coordinates;

                // 2. Calculăm numărul de zile ale călătoriei
                let daysCount = 7;
                if (startDate && endDate) {
                    const sDate = new Date(startDate);
                    const eDate = new Date(endDate);
                    if (!isNaN(sDate) && !isNaN(eDate)) {
                        const diffTime = Math.abs(eDate - sDate);
                        daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                    }
                }

                const forecastDays = Math.min(Math.max(daysCount, 1), 14);

                // 3. Preluăm datele de la Open-Meteo
                const weatherRes = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&forecast_days=${forecastDays}&timezone=auto`
                );

                if (weatherRes.ok) {
                    const data = await weatherRes.json();
                    setWeatherData(data.daily);
                }
            } catch (err) {
                console.warn("Eroare la obținerea vremii:", err);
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
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(0, 173, 181, 0.15)';
                                e.currentTarget.style.transform = 'translateY(-3px)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                                e.currentTarget.style.transform = 'translateY(0)';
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