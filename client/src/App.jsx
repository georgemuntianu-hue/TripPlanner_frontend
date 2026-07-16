import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import TripDetail from './pages/TripDetail';
import EditDay from './pages/EditDay';
import NewTrip from './pages/NewTrip';
import Places from './pages/Places';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';

export default function App() {
    return (
        <Router>
            <Routes>
                {/* Rute Publice */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Rute Protejate */}
                <Route path="/dashboard" element={
                    <PrivateRoute>
                        <Navbar />
                        <Dashboard />
                    </PrivateRoute>
                } />

                <Route path="/new-trip" element={
                    <PrivateRoute>
                        <Navbar />
                        <NewTrip />
                    </PrivateRoute>
                } />

                <Route path="/trips/:id" element={
                    <PrivateRoute>
                        <Navbar />
                        <TripDetail />
                    </PrivateRoute>
                } />

                {/* Ruta de editare zi cu ID-ul zilei în URL */}
                <Route path="/trips/:id/edit/:dayId" element={
                    <PrivateRoute>
                        <Navbar />
                        <EditDay />
                    </PrivateRoute>
                } />

                <Route path="/places" element={
                    <PrivateRoute>
                        <Navbar />
                        <Places />
                    </PrivateRoute>
                } />

                {/* Redirecționare implicită */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </Router>
    );
}