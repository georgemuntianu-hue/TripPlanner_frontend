import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Places from './pages/Places';
import TripDetail from './pages/TripDetail';
import EditDay from './pages/EditDay';
import NewTrip from './pages/NewTrip';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';

// Componentă ajutătoare care rulează în interiorul Router-ului și verifică expirarea de 24 de ore
function AuthTimeoutVerifier() {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const loginTime = localStorage.getItem('loginTime');

        if (token && loginTime) {
            const now = new Date().getTime();
            const twentyFourHours = 24 * 60 * 60 * 1000; // 24 de ore în milisecunde

            // Dacă diferența este mai mare de 24 de ore, ștergem datele și trimitem la Login
            if (now - parseInt(loginTime) > twentyFourHours) {
                console.warn("Sesiunea a expirat (24 ore). Se efectuează deconectarea automată...");
                localStorage.removeItem('token');
                localStorage.removeItem('loginTime');
                navigate('/login');
            }
        }
    }, [location.pathname, navigate]);

    return null; // Această componentă doar rulează logica în spate, nu randează nimic vizual
}

export default function App() {
    return (
        <Router>
            {/* O plasăm aici ca să aibă acces la contextul de navigare (useNavigate / useLocation) */}
            <AuthTimeoutVerifier />

            <div className="app-container">
                <div className="main-content">
                    <Navbar />
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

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

                        <Route path="/trips/:id/edit-day/:dayId" element={
                            <PrivateRoute>
                                <EditDay />
                            </PrivateRoute>
                        } />

                        <Route path="/trips/create" element={
                            <PrivateRoute>
                                <NewTrip />
                            </PrivateRoute>
                        } />

                        <Route path="/places" element={
                            <PrivateRoute>
                                <Places />
                            </PrivateRoute>
                        } />

                        <Route path="*" element={<Login />} />
                    </Routes>
                </div>

                <footer className="app-footer">
                    <div className="footer-content">
                        <span className="footer-text">
                            © {new Date().getFullYear()} TripPlanner.
                        </span>
                        <div className="footer-support">
                            <span>Ai nevoie de ajutor?</span>
                            <a
                                href="https://mail.google.com/mail/?view=cm&fs=1&to=suport@tripplanner.com&su=Ajutor%20TripPlanner"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-link"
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