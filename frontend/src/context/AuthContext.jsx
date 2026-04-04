import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();
axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || '';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from local storage on load
  useEffect(() => {
    const userInfo = localStorage.getItem('careConnectUser');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await axios.post('/api/users/login', { email, password });
      setUser(data);
      localStorage.setItem('careConnectUser', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await axios.post('/api/users/register', userData);
      setUser(data);
      localStorage.setItem('careConnectUser', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error;
    }
  };

  const updateLocation = async (lat, lng) => {
    try {
      const { data } = await axios.put('/api/users/location', { lat, lng });
      const updatedUser = { ...user, location: data.location };
      setUser(updatedUser);
      localStorage.setItem('careConnectUser', JSON.stringify(updatedUser));
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('careConnectUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateLocation, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
