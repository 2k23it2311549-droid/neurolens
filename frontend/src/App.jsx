import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Detection from './pages/Detection';
import Dashboard from './pages/Dashboard';
import Insights from './pages/Insights';
import Settings from './pages/Settings';
import NeurologistDashboard from './pages/NeurologistDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Reports from './pages/Reports';
import BrainLoader from './components/ui/BrainLoader';

// Protected Route Component
const PrivateRoute = () => {
    const { user, loading } = useAuth();
    if (loading) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <BrainLoader text="Initializing NeuroLens..." />
        </div>
    );
    return user ? <Outlet /> : <Navigate to="/login" replace />;
};

// Strict Clinical Route Component
const DoctorRoute = () => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user && (user.role === 'psychologist' || user.role === 'neurologist')
        ? <Outlet />
        : <Navigate to="/" replace />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Routes */}
                    <Route element={<PrivateRoute />}>
                        {/* Standard User Routes */}
                        <Route path="/" element={<Detection />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/insights" element={<Insights />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/reports" element={<Reports />} />

                        {/* Strict Clinical Routes */}
                        <Route element={<DoctorRoute />}>
                            <Route path="/neurologist" element={<NeurologistDashboard />} />
                        </Route>
                    </Route>

                    {/* Catch all redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
