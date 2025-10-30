// Custom hook for authentication state management

import { useState, useEffect } from 'react';
import { AuthService } from '../services/authService';
import type { User } from '../types/api';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const authenticated = AuthService.isAuthenticated();
    const userData = AuthService.getUserData();
    
    setIsAuthenticated(authenticated);
    setUser(userData);
    setLoading(false);
  };

  const logout = () => {
    AuthService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const userData = await AuthService.getUserProfile();
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Failed to refresh user:', error);
      logout();
    }
  };

  return {
    isAuthenticated,
    user,
    loading,
    logout,
    refreshUser,
    checkAuth,
  };
};

