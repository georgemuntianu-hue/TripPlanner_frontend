import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTrips, deleteTrip } from '../api/trips';
import TripCard from '../components/TripCard';

const Dashboard = () => {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const data = await getTrips();
                setTrips(data);
            } catch (err) {
                setError(err.message || 'A apărut o eroare la preluarea datelor.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const handleDelete = async (id) => {
        try {
            await deleteTrip(id);
            setTrips((prevTrips) => prevTrips.filter(trip => trip.id !== id));
        } catch (err) {
            alert(`Nu s-a putut șterge călătoria: ${err.message}`);
        }
    };

    const handleView = (id) => {
        navigate(`/trips/${id}`);
    };

    const totalTrips = trips.length;

    const totalDaysPlanned = trips.reduce((sum, trip) => {
        return sum + (trip.days ? trip.days.length : 0);
    }, 0);

    const savedPlacesCount = 0;

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>TripPlanner Dashboard</h1>

            {/* Secțiunea 3 Metric Cards în Header */}
            <div style={styles.metricsContainer}>
                <div style={styles.metricCard}>
                    <span style={{ color: '#000000', fontSize: '1.1rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Total Trips
                    </span>
                    <p style={styles.metricNumber}>{totalTrips}</p>
                </div>
                <div style={styles.metricCard}>
                    <span style={{ color: '#000000', fontSize: '1.1rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Days Planned
                    </span>
                    <p style={styles.metricNumber}>{totalDaysPlanned}</p>
                </div>
                <div style={styles.metricCard}>
                    <span style={{ color: '#000000', fontSize: '1.1rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Saved Places
                    </span>
                    <p style={styles.metricNumber}>{savedPlacesCount}</p>
                </div>
            </div>

            <h2 style={styles.subtitle}>Călătoriile tale</h2>

            {loading && (
                <div style={styles.loadingContainer}>
                    <p style={{ color: '#ffffff' }}>Se încarcă planurile tale de vacanță...</p>
                </div>
            )}

            {error && !loading && <div style={styles.error}>{error}</div>}

            {!loading && !error && trips.length === 0 && (
                <div style={styles.emptyState}>
                    <p style={{ color: '#000000', fontSize: '1.1rem', marginBottom: '20px' }}>Nu ai nicio călătorie planificată încă. Începe prin a adăuga una!</p>
                    <button style={styles.createBtn} onClick={() => navigate('/trips/create')}>
                        Adaugă prima călătorie
                    </button>
                </div>
            )}

            {!loading && !error && trips.length > 0 && (
                <div style={styles.grid}>
                    {trips.map((trip) => (
                        <TripCard
                            key={trip.id}
                            trip={trip}
                            onView={handleView}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '24px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    title: {
        fontSize: '2rem',
        color: '#ffffff',
        marginBottom: '24px'
    },
    subtitle: {
        fontSize: '1.5rem',
        color: '#ffffff',
        margin: '24px 0 16px 0'
    },
    metricsContainer: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
    },
    metricCard: {
        backgroundColor: '#ffffff',
        border: '1px solid #e9ecef',
        borderRadius: '8px',
        padding: '20px',
        textAlign: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    metricNumber: {
        fontSize: '2.5rem',
        fontWeight: 'bold',
        color: '#1976d2',
        margin: '0'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px'
    },
    loadingContainer: {
        textAlign: 'center',
        padding: '40px'
    },
    error: {
        backgroundColor: '#ffebee',
        color: '#c62828',
        padding: '16px',
        borderRadius: '4px',
        marginBottom: '20px'
    },
    emptyState: {
        textAlign: 'center',
        padding: '60px 20px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '2px dashed #dee2e6'
    },
    createBtn: {
        padding: '10px 20px',
        backgroundColor: '#2e7d32',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        fontSize: '1rem',
        fontWeight: 'bold',
        cursor: 'pointer'
    }
};

export default Dashboard;