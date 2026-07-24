// Cale salvare: client/src/components/TripMap.jsx
import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Pin HTML Vectorial Stilizat (Rosu pentru Oras, Cyan pentru Locatii Salvate)
const createCustomPin = (label, color = '#ef4444') => {
    return L.divIcon({
        className: 'custom-leaflet-pin',
        html: `
            <div style="
                background-color: ${color};
                width: 32px;
                height: 32px;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                display: flex;
                align-items: center;
                justify-content: center;
                border: 2px solid #ffffff;
                box-shadow: 0 4px 10px rgba(0,0,0,0.4);
            ">
                <span style="
                    transform: rotate(45deg);
                    color: #ffffff;
                    font-weight: 800;
                    font-size: 0.85rem;
                    font-family: sans-serif;
                ">${label}</span>
            </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
    });
};

// Componenta pentru centrare dinamica pe harta
function RecenterMap({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, 12);
        }
    }, [center, map]);
    return null;
}

export default function TripMap({ destination, savedPlaces = {} }) {
    const [mapCenter, setMapCenter] = useState(null);
    const [markers, setMarkers] = useState([]);

    useEffect(() => {
        const loadCityMap = async () => {
            const targetDestination = destination || localStorage.getItem('last_active_destination');
            if (!targetDestination) return;

            try {
                // Un singur API call curat direct pentru orasul calatoriei
                const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(targetDestination)}&limit=1`);
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.features && data.features.length > 0) {
                        const coords = data.features[0].geometry.coordinates;
                        const cityPos = [coords[1], coords[0]]; // [lat, lon]

                        setMapCenter(cityPos);

                        const newMarkers = [
                            {
                                position: cityPos,
                                title: `✈️ ${targetDestination}`,
                                label: '✈️',
                                color: '#ef4444'
                            }
                        ];

                        // Adaugam doar locatiile salvate manual de tine
                        const allSaved = Object.values(savedPlaces).flat();
                        for (let p of allSaved) {
                            if (!p.name) continue;
                            try {
                                const pRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(p.name + ', ' + targetDestination)}&limit=1`);
                                if (pRes.ok) {
                                    const pData = await pRes.json();
                                    if (pData?.features?.length > 0) {
                                        const pCoords = pData.features[0].geometry.coordinates;
                                        newMarkers.push({
                                            position: [pCoords[1], pCoords[0]],
                                            title: `📍 ${p.name}`,
                                            label: '📍',
                                            color: '#00adb5'
                                        });
                                    }
                                }
                            } catch (e) {
                                console.warn("Eroare la aducerea locatiei salvate");
                            }
                        }

                        setMarkers(newMarkers);
                    }
                }
            } catch (err) {
                console.error("Eroare la incarcarea hartii orasului:", err);
            }
        };

        loadCityMap();
    }, [destination, savedPlaces]);

    if (!mapCenter) {
        return (
            <div style={{ width: '100%', height: '350px', borderRadius: '16px', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                <p>🗺️ Se încarcă harta pentru {destination || 'oraș'}...</p>
            </div>
        );
    }

    return (
        <div style={{ width: '100%', height: '380px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.3)', margin: '15px 0' }}>
            <MapContainer center={mapCenter} zoom={12} style={{ width: '100%', height: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <RecenterMap center={mapCenter} />

                {markers.map((marker, idx) => (
                    <Marker
                        key={idx}
                        position={marker.position}
                        icon={createCustomPin(marker.label, marker.color)}
                    >
                        <Popup>
                            <div style={{ fontWeight: 'bold', color: '#0f172a' }}>
                                {marker.title}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}