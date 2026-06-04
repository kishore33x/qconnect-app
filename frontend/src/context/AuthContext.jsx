import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext(null);
const STORAGE_KEY = 'qconnect-auth';

const readStoredAuth = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = readStoredAuth();
    if (!stored?.token) {
      setLoading(false);
      return;
    }

    setToken(stored.token);
    setUser(stored.user || null);

    const validate = async () => {
      try {
        const { data } = await api.get('/auth/me');
        const nextUser = data.user;
        setUser(nextUser);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: stored.token, user: nextUser }));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    validate();
  }, []);

  const saveAuth = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }));
  };

  const authCall = async (path, payload) => {
    const { data } = await api.post(path, payload);
    saveAuth(data.token, data.user);
    toast.success(data.message || 'Welcome to QConnect');
    return data.user;
  };

  const login = async (role, payload) => authCall(`/auth/${role}/login`, payload);
  const register = async (role, payload) => authCall(`/auth/${role}/register`, payload);

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    setUser(data.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user: data.user }));
    toast.success(data.message || 'Profile updated');
    return data.user;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
    toast.success('Logged out successfully');
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
      updateProfile,
      setUser,
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
