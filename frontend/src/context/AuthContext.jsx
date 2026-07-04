import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configure axios defaults
  const backendUrl = 'http://localhost:5000';
  axios.defaults.baseURL = backendUrl;

  useEffect(() => {
    const storedToken = localStorage.getItem('aura_token');
    const storedUser = localStorage.getItem('aura_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password, role });
      const { success, token, user } = response.data;

      if (success) {
        setToken(token);
        setUser(user);
        localStorage.setItem('aura_token', token);
        localStorage.setItem('aura_user', JSON.stringify(user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        return { success: true, user };
      }
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Login failed, please check credentials';
      return { success: false, message };
    }
  };

  const register = async (name, email, password, rollNo, preferences) => {
    try {
      const response = await axios.post('/api/auth/register', {
        name,
        email,
        password,
        rollNo,
        preferences
      });
      const { success, token, user } = response.data;

      if (success) {
        setToken(token);
        setUser(user);
        localStorage.setItem('aura_token', token);
        localStorage.setItem('aura_user', JSON.stringify(user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        return { success: true, user };
      }
    } catch (error) {
      console.error('Registration error:', error);
      const message = error.response?.data?.message || 'Registration failed, email or roll number already in use';
      return { success: false, message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('aura_token');
    localStorage.removeItem('aura_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const forgotPassword = async (email, role) => {
    try {
      const response = await axios.post('/api/auth/forgot-password', { email, role });
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Forgot password error:', error);
      const message = error.response?.data?.message || 'Failed to simulate password recovery';
      return { success: false, message };
    }
  };

  const updateProfilePreferences = async (preferences) => {
    try {
      const response = await axios.put('/api/student/profile-preferences', preferences);
      if (response.data.success) {
        const updatedUser = { ...user, preferences };
        setUser(updatedUser);
        localStorage.setItem('aura_user', JSON.stringify(updatedUser));
        return { success: true };
      }
    } catch (error) {
      console.error('Update preferences error:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to update preferences' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      forgotPassword,
      updateProfilePreferences
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
