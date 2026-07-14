const API_URL = 'http://localhost:3001/api';

// Funcție ajutătoare pentru a obține header-ul cu token-ul JWT
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

export const getTrips = async () => {
    const response = await fetch(`${API_URL}/trips`, {
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Eroare la încărcarea călătoriilor');
    return response.json();
};

// Această funcție o apelăm pe pagina de detalii
export const getTrip = async (id) => {
    const response = await fetch(`${API_URL}/trips/${id}`, {
        method: 'GET',
        headers: getAuthHeaders() // Include automat token-ul salvat la login
    });
    if (!response.ok) {
        if (response.status === 401) throw new Error('Autentificare expirată');
        throw new Error('Eroare la încărcarea călătoriei');
    }
    return response.json();
};

export const createTrip = async (tripData) => {
    const response = await fetch(`${API_URL}/trips`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tripData)
    });
    if (!response.ok) throw new Error('Eroare la crearea călătoriei');
    return response.json();
};

export const updateTrip = async (id, tripData) => {
    const response = await fetch(`${API_URL}/trips/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(tripData)
    });
    if (!response.ok) throw new Error('Eroare la actualizarea călătoriei');
    return response.json();
};

export const deleteTrip = async (id) => {
    const response = await fetch(`${API_URL}/trips/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Eroare la ștergerea călătoriei');
    return response.json();
};