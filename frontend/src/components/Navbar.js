import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home';
import Signup from './components/Signup';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import PropertyDetails from './components/PropertyDetails';
import CreateProperty from './components/CreateProperty';
import EditProperty from './components/EditProperty';
import UpdateProfile from './components/UpdateProfile';
import PropertiesPage from './components/PropertiesPage';
import ResetPassword from './components/ResetPassword';
import ForgotPassword from './components/ForgotPassword';
import Booking from './components/Booking';
import ProtectedRoute from './components/ProtectedRoute';
import SellerDashboard from './components/SellerDashboard';
import BuyerDashboard from './components/BuyerDashboard';
import PropertyExplorer from "./components/PropertyExplorer";
import ExternalPropertyDetails from "./components/ExternalPropertyDetails";

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* ✅ Protected routes - redirect to /login if no token */}
        <Route path="/dashboard"        element={<ProtectedRoute element={<Dashboard />} />} />
        <Route path="/admin"            element={<ProtectedRoute element={<AdminDashboard />} />} />
        <Route path="/property/:id"     element={<ProtectedRoute element={<PropertyDetails />} />} />
        <Route path="/create-property"  element={<ProtectedRoute element={<CreateProperty />} />} />
        <Route path="/edit-property/:id"element={<ProtectedRoute element={<EditProperty />} />} />
        <Route path="/update-profile"   element={<ProtectedRoute element={<UpdateProfile />} />} />
        <Route path="/properties"       element={<ProtectedRoute element={<PropertiesPage />} />} />
        <Route path="/explore-properties" element={<ProtectedRoute element={<PropertyExplorer />}/>}/>
        <Route path="/external-property/:id" element={<ProtectedRoute element={<ExternalPropertyDetails />}/>}/>
        <Route path="/booking"          element={<ProtectedRoute element={<Booking />} />} />
        <Route path="/seller-dashboard"  element={<ProtectedRoute element={<SellerDashboard />} />} />
        <Route path="/buyer-dashboard"   element={<ProtectedRoute element={<BuyerDashboard />} />} />

        {/* Catch-all — redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
