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
                    </Routes>
                </div>

                {/* Footer unic */}
                <footer
                    className="app-footer"
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: '100%',
                        height: '60px',
                        boxSizing: 'border-box'
                    }}
                >
                    <div className="footer-content">
                        <span className="footer-text">
                            © 2026 TripPlanner AI. Toate drepturile rezervate.
                        </span>
                        <div className="footer-support">
                            <span>Ai nevoie de ajutor?</span>
                            <a
                                href="https://mail.google.com/mail/?view=cm&fs=1&to=contact@tripplanner.ro&su=Ajutor%20TripPlanner"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-link"
                                style={{ marginLeft: '10px' }}
                            >
                                ✉️ Trimite e-mail via Gmail
                            </a>
                        </div>
                    </div>
                </footer>
            </div>
        </Router>
    );
}