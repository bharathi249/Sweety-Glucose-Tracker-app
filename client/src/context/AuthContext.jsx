import { createContext, useCallback, useEffect, useState } from 'react';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('sweety_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const currentUser = await authService.fetchCurrentUser();
      setUser(currentUser);
    } catch {
      localStorage.removeItem('sweety_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener('sweety:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('sweety:unauthorized', handleUnauthorized);
    };
  }, [loadUser]);

  const register = async (payload) => {
    const data = await authService.registerUser(payload);
    if (data.token) {
      localStorage.setItem('sweety_token', data.token);
    }
    setUser(data.user);
    return data.user;
  };

  const login = async (payload) => {
    const data = await authService.loginUser(payload);
    if (data.token) {
      localStorage.setItem('sweety_token', data.token);
    }
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authService.logoutUser();
    } catch {
      // Clear local session regardless of network errors
    } finally {
      localStorage.removeItem('sweety_token');
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    const updatedUser = await authService.updateProfile(payload);
    setUser(updatedUser);
    return updatedUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        updateProfile,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
