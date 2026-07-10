import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Places from './pages/Places.jsx';
import EditDay from './pages/EditDay.jsx';
import NewTrip from './pages/NewTrip.jsx';
import TripDetail from './pages/TripDetail.jsx';
import Navbar from './components/Navbar.jsx';

export default function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <div className="container">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/new-trip" element={<NewTrip />} />
                    <Route path="/trip/:id" element={<TripDetail />} />
                    <Route path="/edit-day" element={<EditDay />} />
                    <Route path="/places" element={<Places />} />

                    {/* Ruta catch-all cerută în task-urile anterioare */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}