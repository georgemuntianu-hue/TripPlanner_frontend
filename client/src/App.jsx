import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Places from './pages/Places';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar'; // Asigură-te că ai calea corectă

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