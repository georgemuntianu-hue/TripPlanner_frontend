const API_URL = 'http://localhost:3001/api/trips';

// Funcție ajutătoare pentru a prelua token-ul de securitate din localStorage
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

// 1. Obține toate călătoriile utilizatorului autentificat (cu reîmprospătare automată)
export const getTrips = async () => {
    const response = await fetch(API_URL, {
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Eroare la preluarea călătoriilor.');
    return await response.json();
};

// 2. Obține detaliile unei singure călătorii după ID (ex: 28)
export const getTrip = async (id) => {
    if (!id || id === 'undefined') throw new Error('ID-ul călătoriei lipsește.');
    const response = await fetch(`${API_URL}/${id}`, {
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Eroare la preluarea călătoriei.');
    return await response.json();
};

// 3. Creează o călătorie nouă
export const createTrip = async (tripData) => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tripData)
    });
    if (!response.ok) throw new Error('Eroare la crearea călătoriei.');
    return await response.json();
};

// 4. ACTUALIZARE STATUS ÎN MYSQL (Cu excludere asocieri + Fallback denumire)
export const updateTrip = async (id, tripData) => {
    if (!id || id === 'undefined') throw new Error('ID-ul călătoriei lipsește.');

    // Trimitem doar parametrii de bază ai tabelei Trips.
    // Excludem complet array-ul de "days" pentru a nu bloca Sequelize cu erori de Foreign Key.
    // Trimitem și 'state' ca fallback în caz că baza de date folosește această denumire.
    const cleanPayload = {
        destination: tripData.destination,
        status: tripData.status || 'generated',
        state: tripData.status || 'generated',
        startDate: tripData.startDate,
        endDate: tripData.endDate
    };

    console.log("Trimitere update călătorie în MySQL:", cleanPayload);

    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(cleanPayload)
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Cod ${response.status}: ${errText || 'Eroare la actualizarea călătoriei.'}`);
    }
    return await response.json();
};

// 5. RUTA SPECIALĂ PENTRU ZILE (MYSQL): Salvează activitățile serializate ca string JSON
export const updateTripDay = async (tripId, dayId, activities) => {
    if (!tripId || tripId === 'undefined') throw new Error('ID-ul călătoriei lipsește.');
    if (!dayId) throw new Error('ID-ul zilei lipsește.');

    const payload = {
        activities: JSON.stringify(activities)
    };

    const response = await fetch(`${API_URL}/${tripId}/days/${dayId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Cod ${response.status}: ${errText || 'Eroare la actualizarea zilei.'}`);
    }
    return await response.json();
};

// 6. Șterge o călătorie existentă
export const deleteTrip = async (id) => {
    if (!id || id === 'undefined') throw new Error('ID-ul călătoriei lipsește.');
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Eroare la ștergerea călătoriei.');
    return await response.json();
};