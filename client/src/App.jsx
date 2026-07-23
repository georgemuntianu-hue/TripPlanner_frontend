import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Places from './pages/Places';
import TripDetail from './pages/TripDetail';
import EditDay from './pages/EditDay';
import NewTrip from './pages/NewTrip';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot'; // 🌟 1. AM IMPORTAT CHATBOT-UL AICI!
import Help from './pages/Help';

// În interiorul <Routes>:

export default function App() {
    return (
        <Router>
            <div className="app-container" style={{ position: 'relative', minHeight: '100vh' }}>
                <div className="main-content" style={{ paddingBottom: '80px' }}>
                    <Navbar />

                    {/* 🌟 2. AM ADĂUGAT CHATBOT-UL AICI! Va apărea butonul plutitor peste tot */}
                    <Chatbot />

                    <Routes>
                        {/* RUTE PUBLICE */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* RUTE PROTEJATE (PREMIUM) */}
                        <Route path="/dashboard" element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        } />

                        {/* Ruta de creare mutată sus */}
                        <Route path="/trips/create" element={
                            <PrivateRoute>
                                <NewTrip />
                            </PrivateRoute>
                        } />

                        {/* Vizualizare Detalii Călătorie */}
                        <Route path="/trips/:id" element={
                            <PrivateRoute>
                                <TripDetail />
                            </PrivateRoute>
                        } />

                        {/* Editare Activități pe Zile */}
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

                        {/* Redirecționare implicită */}
                        <Route path="*" element={<Login />} />
                        <Route path="/help" element={<Help />} />
                    </Routes>
                </div>

               
            </div>
        </Router>
    );
}