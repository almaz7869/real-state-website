import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('terrain_user');
    const token = localStorage.getItem('terrain_token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setInitializing(false);
  }, []);

  function persistSession(authResponse) {
    const { token, userId, name, email, role } = authResponse;
    const sessionUser = { userId, name, email, role };
    localStorage.setItem('terrain_token', token);
    localStorage.setItem('terrain_user', JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  async function login(credentials) {
    const response = await authService.login(credentials);
    return persistSession(response);
  }

  async function register(payload) {
    const response = await authService.register(payload);
    return persistSession(response);
  }

  function logout() {
    localStorage.removeItem('terrain_token');
    localStorage.removeItem('terrain_user');
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: !!user,
    isAgent: user?.role === 'AGENT' || user?.role === 'ADMIN',
    initializing,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
