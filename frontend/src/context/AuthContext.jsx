import React, { createContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/axiosInstance';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [favouriteIds, setFavouriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const loadFavourites = useCallback(async (token) => {
    if (!token) {
      setFavouriteIds(new Set());
      return;
    }
    try {
      const { data } = await api.get('/favorites');
      setFavouriteIds(new Set(data.map((p) => p.id)));
    } catch {
      setFavouriteIds(new Set());
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('crest_jwt');
    if (!token) {
      setUser(null);
      setFavouriteIds(new Set());
      setLoading(false);
      return;
    }
    try {
      const decoded = jwtDecode(token);
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        localStorage.removeItem('crest_jwt');
        localStorage.removeItem('crest_user');
        setUser(null);
        setFavouriteIds(new Set());
        setLoading(false);
        return;
      }
      const { data } = await api.get('/auth/me');
      setUser(data);
      localStorage.setItem('crest_user', JSON.stringify(data));
      await loadFavourites(token);
    } catch {
      localStorage.removeItem('crest_jwt');
      localStorage.removeItem('crest_user');
      setUser(null);
      setFavouriteIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [loadFavourites]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    localStorage.setItem('crest_jwt', data.token);
    localStorage.setItem('crest_user', JSON.stringify(data.user));
    setUser(data.user);
    await loadFavourites(data.token);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('crest_jwt', data.token);
    localStorage.setItem('crest_user', JSON.stringify(data.user));
    setUser(data.user);
    await loadFavourites(data.token);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('crest_jwt');
    localStorage.removeItem('crest_user');
    setUser(null);
    setFavouriteIds(new Set());
  };

  const toggleFavourite = async (propertyId) => {
    const { data } = await api.post(`/favorites/${propertyId}`);
    setFavouriteIds((prev) => {
      const next = new Set(prev);
      if (data.favourited) {
        next.add(propertyId);
      } else {
        next.delete(propertyId);
      }
      return next;
    });
    return data.favourited;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        favouriteIds,
        login,
        register,
        logout,
        refreshProfile,
        toggleFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
