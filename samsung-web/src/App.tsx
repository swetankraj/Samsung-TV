import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HomeDataProvider } from './contexts/HomeDataContext';
import SplashScreen from './components/SplashScreen';
import ActivationScreen from './pages/ActivationScreen';
import LoginPasswordScreen from './pages/LoginPasswordScreen';
import LoginPhoneScreen from './pages/LoginPhoneScreen';
import LoginOTPScreen from './pages/LoginOTPScreen';
import HomeScreen from './pages/HomeScreen';
import SearchPage from './pages/SearchPage';
import MoviesPage from './pages/MoviesPage';
import SeriesPage from './pages/SeriesPage';
import MyListPage from './pages/MyListPage';
import SettingsPage from './pages/SettingsPage';
import { AuthService } from './services/authService';
import './styles/global.css';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = AuthService.isAuthenticated();
  
  if (!isAuthenticated) {
    return <Navigate to="/activation" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <HomeDataProvider>
        <Routes>
        {/* Splash Screen - Entry point */}
        <Route path="/" element={<SplashScreen videoUrl="/splash.mp4" />} />

        {/* Activation Screen */}
        <Route path="/activation" element={<ActivationScreen />} />

        {/* Login Screens */}
        <Route path="/login/password" element={<LoginPasswordScreen />} />
        <Route path="/login/otp" element={<LoginPhoneScreen />} />
        <Route path="/login/otp/verify" element={<LoginOTPScreen />} />

        {/* Home Screen (Protected) */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomeScreen />
            </ProtectedRoute>
          }
        />

        {/* Navigation Pages (Protected) */}
        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/movies"
          element={
            <ProtectedRoute>
              <MoviesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/series"
          element={
            <ProtectedRoute>
              <SeriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mylist"
          element={
            <ProtectedRoute>
              <MyListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to splash */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </HomeDataProvider>
    </Router>
  );
}

export default App;
