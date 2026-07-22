// Cale salvare: client/src/api/places.js

const getBaseUrl = () => {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:3001/api/places`;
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
 * 1. Preluare toate locurile salvate
 */
export const getPlaces = async (tripId = null) => {
    const url = tripId ? `${API_BASE_URL}?trip_id=${tripId}` : API_BASE_URL;

    const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    const textData = await response.text();
    let data;

    try {
        data = JSON.parse(textData);
    } catch (e) {
        console.error("Serverul nu a trimis JSON valid la getPlaces:", textData);
        return [];
    }

    if (!response.ok) {
        throw new Error(data?.message || data?.error || 'Nu s-au putut încărca locurile.');
    }

    return Array.isArray(data) ? data : [];
};

/**
 * 2. Salvare loc nou
 */
export const addPlace = async (placeData) => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(placeData)
    });

    const textData = await response.text();
    let data;

    try {
        data = JSON.parse(textData);
    } catch (e) {
        throw new Error("Răspuns invalid de la server la adăugarea locului.");
    }

    if (!response.ok) {
        throw new Error(data?.message || data?.error || 'Nu s-a putut salva locul.');
    }

    return data;
};

/**
 * 3. Ștergere loc
 */
export const deletePlace = async (id) => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });

    const textData = await response.text();
    let data;

    try {
        data = JSON.parse(textData);
    } catch (e) {
        data = {};
    }

    if (!response.ok) {
        throw new Error(data?.message || data?.error || 'Nu s-a putut șterge locul.');
    }

    return data;
};

// 🌟 ALIAS-URI DE COMPATIBILITATE PENTRU PLACES.JSX
export const createPlace = addPlace;
export const savePlace = addPlace;
export const getSavedPlaces = getPlaces;