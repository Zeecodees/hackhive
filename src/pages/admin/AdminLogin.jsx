import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AdminAuthContext } from '../../context/AdminAuthContext';
import AdminNavbar from '../../components/AdminNavbar';
import { ShieldAlert, KeyRound, User, LogIn, ArrowLeft, Info, Lock } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { adminLogin, loading, isAdminLoggedIn } = useContext(AdminAuthContext);
  const navigate = useNavigate();

  // If already authenticated as admin, redirect to admin dashboard
  useEffect(() => {
    if (isAdminLoggedIn) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAdminLoggedIn, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both admin username/email and password.');
      return;
    }

    const res = await adminLogin(username.trim(), password);
    if (res.success) {
      navigate('/admin/dashboard');
    } else {
      setErrorMsg(res.message || 'Invalid admin credentials');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-dark)' }}>
      <AdminNavbar />

      <div className="container" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem' }}>
        <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2.25rem', borderColor: 'rgba(239, 68, 68, 0.4)' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div style={{ 
              width: '56px', 
              height: '56px', 
              borderRadius: '50%', 
              background: 'rgba(239, 68, 68, 0.15)', 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#ef4444',
              marginBottom: '0.85rem',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}>
              <ShieldAlert size={28} />
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-light)', marginBottom: '0.25rem' }}>
              Admin Portal Login
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              Restricted management access for HackHive system administrators
            </p>
          </div>

          {/* Configured Credentials Info Notice */}
          <div style={{
            background: 'rgba(139, 92, 246, 0.08)',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            borderRadius: '6px',
            padding: '0.65rem 0.85rem',
            marginBottom: '1.25rem',
            fontSize: '0.78rem',
            color: 'var(--text-dim)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.45rem'
          }}>
            <Info size={15} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: 'var(--text-light)' }}>Configured Admin Credentials:</strong>
              <div style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)', marginTop: '0.15rem' }}>
                Username: admin or admin@hackhive.edu<br />
                Password: admin123
              </div>
            </div>
          </div>

          {errorMsg && (
            <div style={{ 
              background: 'rgba(239, 68, 68, 0.15)', 
              color: '#f87171', 
              border: '1px solid #ef4444', 
              padding: '0.75rem 1rem', 
              borderRadius: '6px', 
              marginBottom: '1.25rem',
              fontSize: '0.85rem'
            }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                <User size={14} style={{ color: 'var(--text-muted)' }} /> Admin Username or Email
              </label>
              <input
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or admin@hackhive.edu"
                required
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                <KeyRound size={14} style={{ color: 'var(--text-muted)' }} /> Admin Password
              </label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-danger" 
              disabled={loading}
              style={{ padding: '0.75rem', fontSize: '0.95rem', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}
            >
              <Lock size={16} />
              <span>{loading ? 'Verifying Admin Session...' : 'Authenticate as Admin'}</span>
            </button>
          </form>

          <div style={{ marginTop: '1.75rem', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
            <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
              <ArrowLeft size={15} /> Return to Student Login Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
