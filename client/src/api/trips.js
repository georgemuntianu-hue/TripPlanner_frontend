// Funcție ajutătoare pentru a prelua header-ele de autorizare cu Token JWT
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const getTrips = async () => {
    const response = await fetch('/api/trips', {
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Nu s-au putut prelua călătoriile');
    return response.json();
};

export const getTrip = async (id) => {
    const response = await fetch(`/api/trips/${id}`, {
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Nu s-a putut prelua călătoria');
    return response.json();
};

export const createTrip = async (tripData) => {
    const response = await fetch('/api/trips', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tripData)
    });
    if (!response.ok) throw new Error('Nu s-a putut crea călătoria');
    return response.json();
};

export const deleteTrip = async (id) => {
    const response = await fetch(`/api/trips/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Nu s-a putut șterge călătoria');
    return response.json();
};

export const updateTripDay = async (tripId, dayNumber, activities) => {
    const response = await fetch(`/api/trips/${tripId}/days`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            dayNumber,
            activities: JSON.stringify(activities)
        })
    });
    if (!response.ok) throw new Error('Nu s-au putut salva activitățile');
    return response.json();
};