import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AdminAuthContext } from '../context/AdminAuthContext';
import { Terminal, LogIn, ArrowRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const { login, loading: studentLoading } = useContext(AuthContext);
  const { adminLogin, loading: adminLoading } = useContext(AdminAuthContext);
  const navigate = useNavigate();

  const loading = studentLoading || adminLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Please fill in both email and password.');
      return;
    }

    if (!email.includes('@') && email.trim().toLowerCase() !== 'admin') {
      setFormError('Please enter a valid email address.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Admin authentication flow through dedicated backend endpoint POST /api/admin/login
    if (
      normalizedEmail === 'admin@hackhive.com' ||
      normalizedEmail === 'admin@hackhive.edu' ||
      normalizedEmail === 'admin'
    ) {
      const res = await adminLogin(normalizedEmail, password);
      if (res.success) {
        navigate('/admin/dashboard');
      } else {
        setFormError(res.message || 'Invalid email or password.');
      }
      return;
    }

    // 2. Student authentication flow through student login endpoint POST /api/auth/login
    const res = await login(normalizedEmail, password);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setFormError(res.message || 'Invalid email or password.');
    }
  };

  return (
    <div
      className="container"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '80vh'
      }}
    >
      <div className="auth-wrapper" style={{ width: '100%' }}>

        <div className="auth-header">
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}
          >
            <Terminal size={42} className="brand-purple" />
          </div>

          <h1
            className="brand-title"
            style={{ justifyContent: 'center' }}
          >
            Hack<span className="brand-cyan">Hive</span>
          </h1>

          <p
            className="page-subtitle"
            style={{ marginBottom: 0 }}
          >
            Welcome back! Login to your account
          </p>
        </div>

        {formError && (
          <div className="alert-danger">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label className="form-label">
              Email Address
            </label>

            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@college.edu or admin@hackhive.com"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Password
            </label>

            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
            style={{ marginTop: '1.25rem' }}
          >
            <LogIn size={18} />

            <span>
              {loading ? 'Authenticating...' : 'Login'}
            </span>
          </button>

        </form>

        <div className="auth-footer">
          <p>Don't have an account yet?</p>

          <Link
            to="/signup"
            className="btn btn-secondary btn-block"
            style={{ marginTop: '0.75rem' }}
          >
            <span>Go to Signup</span>
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </div>
  );
}