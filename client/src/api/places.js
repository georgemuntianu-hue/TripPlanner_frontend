// Cale salvare: client/src/api/places.js

const BASE_URL = 'http://localhost:3001/api/places';

// 1. Încarcă toate locurile salvate global
export const getPlaces = async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(BASE_URL, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Nu s-au putut prelua locațiile salvate.");
    }
    return response.json();
};

// 2. Creează un loc nou
export const createPlace = async (placeData) => {
    const token = localStorage.getItem('token');
    const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            name: placeData.name,
            description: placeData.notes || placeData.description || '', // acceptă name și note/description
            trip_id: placeData.tripId || null,
            day_number: placeData.dayNumber || null
        })
    });

    if (!response.ok) {
        throw new Error("Nu s-a putut salva locația.");
    }
    return response.json();
};

// 3. Șterge o locație existentă
export const deletePlace = async (placeId) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${BASE_URL}/${placeId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Nu s-a putut șterge locația.");
    }
    return response.json();
};