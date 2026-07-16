import React from 'react';

export default function TripCard({ trip, onView, onDelete }) {
    // PROTECȚIE ULTRA: Dacă trip lipsește din greșeală, nu crăpăm aplicația
    if (!trip) return null;

    const tripId = trip._id || trip.id;
    const isGenerated = trip.status === 'generated';

    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.08)',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%'
        }}>
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>📍 {trip.destination || 'Fără destinație'}</h3>
                    <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        padding: '4px 8px',
                        borderRadius: '10px',
                        background: isGenerated ? '#4caf50' : '#757575',
                        color: '#fff'
                    }}>
                        {trip.status || 'draft'}
                    </span>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', margin: '10px 0' }}>
                    📅 {trip.startDate ? new Date(trip.startDate).toLocaleDateString() : 'Dată nespecificată'}
                </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                <button
                    onClick={() => tripId && onView(tripId)}
                    style={{
                        flex: 1,
                        padding: '10px',
                        background: '#00adb5',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    Vizualizează
                </button>
                <button
                    onClick={() => {
                        if (tripId && window.confirm(`Sigur vrei să ștergi călătoria în ${trip.destination || 'această destinație'}?`)) {
                            onDelete(tripId);
                        }
                    }}
                    style={{
                        padding: '10px 15px',
                        background: '#ff8a80',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    Șterge
                </button>
            </div>
        </div>
    );
}