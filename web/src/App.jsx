import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

// Pages
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ParkingDetailPage from './pages/ParkingDetailPage';
import PaymentPage from './pages/PaymentPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import MyBookingsPage from './pages/dashboard/MyBookingsPage';
import MyParkingSpotsPage from './pages/dashboard/MyParkingSpotsPage';
import FavoritesPage from './pages/dashboard/FavoritesPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import PaymentSettingsPage from './pages/dashboard/PaymentSettingsPage';
import SecurityPage from './pages/dashboard/SecurityPage';
// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersManagement from './pages/admin/UsersManagement';

// Components
import PrivateRoute from './components/PrivateRoute';
import { loadUser } from './store/slices/authSlice';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    // Load user from token on app start
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  if (loading) {
    return <div>Yükleniyor...</div>;
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/parking/:id" element={<ParkingDetailPage />} />
        <Route path="/payment" element={<PaymentPage />} />
      </Route>

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} 
        />
        <Route 
          path="/register" 
          element={isAuthenticated ? <Navigate to="/dashboard" /> : <RegisterPage />} 
        />
      </Route>

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route path="parking-spots" element={<MyParkingSpotsPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="payment-settings" element={<PaymentSettingsPage />} />
        <Route path="security" element={<SecurityPage />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <PrivateRoute requireAdmin>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UsersManagement />} />
        <Route path="parkings" element={<div>Otopark Yönetimi (Yakında)</div>} />
        <Route path="bookings" element={<div>Rezervasyon Yönetimi (Yakında)</div>} />
        <Route path="payments" element={<div>Ödeme Yönetimi (Yakında)</div>} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<div>404 - Sayfa Bulunamadı</div>} />
    </Routes>
  );
}

export default App;

