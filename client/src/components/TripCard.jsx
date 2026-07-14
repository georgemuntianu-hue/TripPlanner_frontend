import React from 'react';

const TripCard = ({ trip, onView, onDelete }) => {
    // Extragem toate denumirile posibile pe care le-ar putea trimite backend-ul
    const { id, destination, name, title, start_date, end_date, days } = trip;

    // Alegem prima proprietate care nu este goală
    const tripName = destination || name || title || 'Vacanță planificată';

    const isGenerated = days && days.length > 0;

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('ro-RO', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const handleDeleteClick = () => {
        if (window.confirm(`Sigur dorești să ștergi călătoria: ${tripName}?`)) {
            onDelete(id);
        }
    };

    return (
        <div style={styles.card}>
            <div style={styles.cardHeader}>
                {/* Folosim un span puternic securizat cu culoare neagră inline */}
                <span style={{ color: '#000000', fontSize: '1.25rem', fontWeight: 'bold', display: 'block' }}>
                    {tripName}
                </span>
                <span style={{
                    ...styles.badge,
                    backgroundColor: isGenerated ? '#2e7d32' : '#757575',
                    color: '#ffffff'
                }}>
                    {isGenerated ? 'Generated' : 'Draft'}
                </span>
            </div>

            <span style={{ color: '#2d3748', fontSize: '0.95rem', fontWeight: '500', display: 'block', marginBottom: '16px' }}>
                📅 {formatDate(start_date)} - {formatDate(end_date)}
            </span>

            <div style={styles.actions}>
                <button onClick={() => onView(id)} style={styles.viewBtn}>
                    Vizualizează
                </button>
                <button onClick={handleDeleteClick} style={styles.deleteBtn}>
                    Șterge
                </button>
            </div>
        </div>
    );
};

const styles = {
    card: {
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        padding: '16px',
        backgroundColor: '#ffffff',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '160px'
    },
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px',
        gap: '8px'
    },
    badge: {
        padding: '4px 8px',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        whiteSpace: 'nowrap'
    },
    actions: {
        display: 'flex',
        gap: '8px'
    },
    viewBtn: {
        flex: 1,
        padding: '8px',
        backgroundColor: '#1976d2',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    deleteBtn: {
        padding: '8px 12px',
        backgroundColor: '#d32f2f',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold'
    }
};

export default TripCard;