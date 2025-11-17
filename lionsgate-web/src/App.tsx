import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import SplashScreen from './components/SplashScreen';
import ActivationScreen from './pages/ActivationScreen';
import LoginPasswordScreen from './pages/LoginPasswordScreen';
import LoginPhoneScreen from './pages/LoginPhoneScreen';
import LoginOTPScreen from './pages/LoginOTPScreen';
import HomeScreen from './pages/HomeScreen';
import TvDetailScreen from './pages/TvDetailScreen';
import VideoPlayerPage from './pages/VideoPlayerPage';
import SearchPage from './pages/SearchPage';
import MoviesPage from './pages/MoviesPage';
import SeriesPage from './pages/SeriesPage';
import MyListPage from './pages/MyListPage';
import SettingsPage from './pages/SettingsPage';
import { AuthService } from './services/authService';
import { analyticsService } from './services/analyticsService';
import { getScreenInfo } from './utils/imageSizes';

// Log screen resolution on app load
console.log('📺 TV Screen Info:', getScreenInfo());

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = AuthService.isAuthenticated();
  
  if (!isAuthenticated) {
    return <Navigate to="/activation" replace />;
  }

  return <>{children}</>;
};

function App() {
  // Initialize CleverTap on app mount
  useEffect(() => {
    const initializeAnalytics = async () => {
      try {
        await analyticsService.initialize();
        
        // Track app launched event
        analyticsService.trackAppLaunched({
          platform: 'LG TV',
          appVersion: '1.0.0',
          osVersion: navigator.userAgent,
          screenResolution: `${window.screen.width}x${window.screen.height}`,
        });
      } catch (error) {
        console.error('Failed to initialize analytics:', error);
        // App continues to work even if analytics fails
      }
    };

    initializeAnalytics();
  }, []);

  return (
    <Provider store={store}>
      <Router>
        <Routes>
        {/* Splash Screen - Entry point */}
        <Route path="/" element={<SplashScreen videoUrl="/splash.mp4" />} />

        {/* Activation Screen */}
        <Route path="/activation" element={<ActivationScreen />} />

        {/* Login Screens */}
        <Route path="/login/password" element={<LoginPasswordScreen />} />
        <Route path="/login/phone" element={<LoginPhoneScreen />} />
        <Route path="/login/otp" element={<LoginOTPScreen />} />

        {/* Home Screen (Protected) */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomeScreen />
            </ProtectedRoute>
          }
        />

        {/* Detail Screen (Protected) */}
        <Route
          path="/detail"
          element={
            <ProtectedRoute>
              <TvDetailScreen />
            </ProtectedRoute>
          }
        />

        {/* Video Player (Protected) */}
        <Route
          path="/player"
          element={
            <ProtectedRoute>
              <VideoPlayerPage />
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
      </Router>
    </Provider>
  );
}

export default App;
