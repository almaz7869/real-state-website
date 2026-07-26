import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Listings from './pages/Listings';
import PropertyDetail from './pages/PropertyDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Favorites from './pages/Favorites';
import AgentDashboard from './pages/AgentDashboard';
import AddEditProperty from './pages/AddEditProperty';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/favorites" element={
            <ProtectedRoute><Favorites /></ProtectedRoute>
          } />

          <Route path="/agent" element={
            <ProtectedRoute requireAgent><AgentDashboard /></ProtectedRoute>
          } />
          <Route path="/agent/properties/new" element={
            <ProtectedRoute requireAgent><AddEditProperty /></ProtectedRoute>
          } />
          <Route path="/agent/properties/:id/edit" element={
            <ProtectedRoute requireAgent><AddEditProperty /></ProtectedRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
