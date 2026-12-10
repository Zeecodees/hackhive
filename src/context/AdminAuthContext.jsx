import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AdminAuthContext = createContext();

// Setup global Axios interceptor to automatically attach admin token to admin API requests
axios.interceptors.request.use((config) => {
  const savedAdmin = localStorage.getItem('hackhive_admin');
  if (savedAdmin) {
    try {
      const parsed = JSON.parse(savedAdmin);
      const token = parsed?.token || 'admin_session_token_hackhive_2026';
      config.headers['x-admin-token'] = token;
      config.headers['x-admin-role'] = 'admin';
      config.headers['Authorization'] = `Bearer ${token}`;
    } catch (e) {
      // ignore JSON parse error
    }
  }
  return config;
});

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('hackhive_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (admin) {
      localStorage.setItem('hackhive_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('hackhive_admin');
    }
  }, [admin]);

  const adminLogin = async (identifier, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/admin/login', {
        email: identifier,
        username: identifier,
        password
      });
      if (res.data.success) {
        const adminData = {
          ...(res.data.admin || { username: 'admin', name: 'HackHive Admin', role: 'admin' }),
          token: res.data.adminToken || 'admin_session_token_hackhive_2026'
        };
        setAdmin(adminData);
        return { success: true, admin: adminData };
      } else {
        setError(res.data.message || 'Invalid credentials');
        return { success: false, message: res.data.message || 'Invalid credentials' };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = () => {
    setAdmin(null);
    localStorage.removeItem('hackhive_admin');
  };

  return (
    <AdminAuthContext.Provider value={{ admin, isAdminLoggedIn: !!admin, adminLogin, adminLogout, loading, error }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
