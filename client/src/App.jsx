import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewTrip from './pages/NewTrip';
import TripDetail from './pages/TripDetail';
import EditDay from './pages/EditDay';
import Places from './pages/Places';

function App() {
    return (
        <BrowserRouter>
            {/* Navbar-ul este vizibil pe toate paginile */}
            <Navbar />

            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/new-trip" element={<NewTrip />} />
                <Route path="/trip/:id" element={<TripDetail />} />
                <Route path="/edit-day" element={<EditDay />} />
                <Route path="/places" element={<Places />} />

                {/* Catch-all care redirecționează spre /dashboard dacă ruta nu există */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;