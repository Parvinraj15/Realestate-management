import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AiBackgroundVideo from './components/AiBackgroundVideo';
import AiVoiceAssistant from './components/AiVoiceAssistant';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import ComparePage from './pages/ComparePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardLayout from './pages/DashboardLayout';
import DashboardOverview from './pages/DashboardOverview';
import ProfilePage from './pages/ProfilePage';
import MyPropertiesPage from './pages/MyPropertiesPage';
import PropertyFormPage from './pages/PropertyFormPage';
import FavouritesPage from './pages/FavouritesPage';
import EnquiriesPage from './pages/EnquiriesPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-enter">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/buy" element={<PropertiesPage mode="BUY" />} />
        <Route path="/rent" element={<PropertiesPage mode="RENT" />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated User Dashboard */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="favourites" element={<FavouritesPage />} />
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />

            <Route element={<ProtectedRoute allowedRoles={['OWNER', 'ADMIN']} />}>
              <Route path="my-properties" element={<MyPropertiesPage />} />
              <Route path="add-property" element={<PropertyFormPage />} />
              <Route path="edit-property/:id" element={<PropertyFormPage />} />
            </Route>
          </Route>
        </Route>

        {/* Admin Only */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CompareProvider>
        <Router>
          <AiBackgroundVideo />
          <div className="app-shell">
            <Navbar />
            <main className="app-main">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
          <AiVoiceAssistant />
        </Router>
      </CompareProvider>
    </AuthProvider>
  );
}

export default App;
