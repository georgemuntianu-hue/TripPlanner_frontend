// Cale salvare: client/src/api/trips.js

/**
 * Încarcă toate călătoriile utilizatorului (pentru Dashboard)
 */
export const getTrips = async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/trips`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Nu s-au putut încărca călătoriile.');
    }

    return response.json();
};

/**
 * Încarcă o singură călătorie după ID-ul său (pentru TripDetail)
 */
export const getTrip = async (id) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/trips/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Nu s-a putut încărca călătoria.');
    }

    return response.json();
};

/**
 * Creează o călătorie nouă (pentru NewTrip)
 */
export const createTrip = async (tripData) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/trips`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(tripData)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Crearea călătoriei a eșuat.');
    }

    return response.json();
};

/**
 * Actualizează activitățile unei zile specifice din itinerar (pentru EditDay)
 */
export const updateTripDay = async (tripId, dayNumber, activities) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/trips/${tripId}/days/${dayNumber}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ activities })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Nu s-a putut salva modificarea zilei.');
    }

    return response.json();
};

/**
 * Șterge o călătorie completă din baza de date după ID
 */
export const deleteTrip = async (id) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/trips/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Ștergerea călătoriei a eșuat.');
    }

    return response.json();
};

/**
 * Trimite cererea de generare itinerar prin AI către backend (pentru TripDetail)
 * 🌟 CORECTAT: Trimite și limba ('ro' / 'en') selectată în body ca să o preia corect backend-ul!
 */
export const generateItinerary = async (id, lang = 'ro') => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/trips/${id}/generate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ lang })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Generarea itinerariului a eșuat.');
    }

    return response.json();
};