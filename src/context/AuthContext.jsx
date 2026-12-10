import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hackhive_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem('hackhive_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('hackhive_user');
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('/api/auth/login', {
        email,
        password
      });

      if (res.data.success) {
        setUser(res.data.user);

        // Return the user so Login.jsx can check the role
        return {
          success: true,
          user: res.data.user
        };
      } else {
        setError(res.data.message || 'Login failed');

        return {
          success: false,
          message: res.data.message
        };
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Server connection error during login';

      setError(msg);

      return {
        success: false,
        message: msg
      };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('/api/auth/signup', {
        name,
        email,
        password
      });

      if (res.data.success) {
        setUser(res.data.user);

        return {
          success: true,
          user: res.data.user
        };
      } else {
        setError(res.data.message || 'Signup failed');

        return {
          success: false,
          message: res.data.message
        };
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Server connection error during signup';

      setError(msg);

      return {
        success: false,
        message: msg
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hackhive_user');
  };

  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        updateUser,
        loading,
        error
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}