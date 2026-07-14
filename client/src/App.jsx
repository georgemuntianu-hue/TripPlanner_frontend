import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Places from './pages/Places';
import TripDetail from './pages/TripDetail';
import EditDay from './pages/EditDay'; // 1. Importăm pagina de editare a zilei
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';

export default function App() {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Rute protejate */}
                <Route path="/dashboard" element={
                    <PrivateRoute>
                        <Dashboard />
                    </PrivateRoute>
                } />

                <Route path="/trips/:id" element={
                    <PrivateRoute>
                        <TripDetail />
                    </PrivateRoute>
                } />

                {/* 2. Adăugăm ruta securizată pentru editarea activităților dintr-o zi */}
                <Route path="/trips/:id/edit-day/:dayId" element={
                    <PrivateRoute>
                        <EditDay />
                    </PrivateRoute>
                } />

                <Route path="/places" element={
                    <PrivateRoute>
                        <Places />
                    </PrivateRoute>
                } />

                {/* Rută fallback */}
                <Route path="*" element={<Login />} />
            </Routes>
        </Router>
    );
}