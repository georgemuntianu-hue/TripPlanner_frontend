// Cale salvare: client/src/api/trips.js

/**
 * Preluăm dinamic IP-ul din browser și adăugăm OBLIGATORIU /api/trips
 */
const getBaseUrl = () => {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:3001/api/trips`;
};

const API_BASE_URL = getBaseUrl();

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

/**
 * 1. Preluare toate călătoriile utilizatorului
 */
export const getTrips = async () => {
    const response = await fetch(API_BASE_URL, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    const data = await response.json().catch(() => ([]));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Nu s-au putut încărca călătoriile.');
    }

    return Array.isArray(data) ? data : [];
};

/**
 * 2. Preluare o singură călătorie după ID
 */
export const getTripById = async (id) => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Nu s-a putut încărca călătoria.');
    }

    return data;
};

// Alias-uri de compatibilitate
export const getTrip = getTripById;
export const getTripWithItinerary = getTripById;

/**
 * 3. Generare itinerariu
 */
export const generateItinerary = async (tripId, preferences = {}) => {
    const response = await fetch(`${API_BASE_URL}/${tripId}/generate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(preferences)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Generarea itinerariului a eșuat.');
    }

    return data;
};

/**
 * 4. Creare călătorie nouă
 */
export const createTrip = async (tripData) => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tripData)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Crearea călătoriei a eșuat.');
    }

    return data;
};

/**
 * 5. Actualizare călătorie
 */
export const updateTrip = async (id, tripData) => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(tripData)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Actualizarea călătoriei a eșuat.');
    }

    return data;
};

/**
 * 6. Ștergere călătorie
 */
export const deleteTrip = async (id) => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Ștergerea călătoriei a eșuat.');
    }

    return data;
};