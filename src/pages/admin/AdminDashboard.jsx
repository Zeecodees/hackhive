import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Users, Trophy, UsersRound, Megaphone, ShieldCheck, ArrowRight, Activity, PlusCircle, RefreshCw, Download, ClipboardList } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalHackathons: 0,
    totalTeams: 0,
    totalRegistrations: 0,
    pendingRegistrations: 0,
    approvedRegistrations: 0,
    totalAnnouncements: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch admin stats:', err?.message || err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {/* Header Banner */}
      <div className="card" style={{ 
        padding: '2rem', 
        marginBottom: '2rem', 
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(139, 92, 246, 0.15) 100%)', 
        borderColor: 'rgba(239, 68, 68, 0.4)' 
      }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              background: 'rgba(239, 68, 68, 0.2)', 
              padding: '0.25rem 0.75rem', 
              borderRadius: '50px', 
              color: '#fca5a5', 
              fontSize: '0.85rem', 
              fontWeight: 600, 
              marginBottom: '0.75rem',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}>
              <ShieldCheck size={14} /> HackHive Administrator Operations
            </div>
            <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>
              Admin Overview Dashboard
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '650px' }}>
              Manage users, create and edit hackathons, post real-time announcements, and monitor total teams across the platform.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
           
            <button onClick={fetchStats} className="btn btn-secondary" style={{ padding: '0.75rem 1.25rem' }}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span>Refresh Stats</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 4 Stats Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: '2.5rem' }}>
        {/* Total Users */}
        <div className="stat-card" style={{ borderColor: 'rgba(139, 92, 246, 0.3)' }}>
          <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.2)', color: 'var(--primary-purple)' }}>
            <Users size={28} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : stats.totalUsers}</div>
            <div className="stat-title">Total Users</div>
          </div>
        </div>

        {/* Total Hackathons */}
        <div className="stat-card" style={{ borderColor: 'rgba(6, 182, 212, 0.3)' }}>
          <div className="stat-icon cyan">
            <Trophy size={28} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : stats.totalHackathons}</div>
            <div className="stat-title">Total Hackathons</div>
          </div>
        </div>

        {/* Total Teams / Registrations */}
        <div className="stat-card" style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }}>
            <ClipboardList size={28} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : (stats.totalRegistrations !== undefined ? stats.totalRegistrations : stats.totalTeams)}</div>
            <div className="stat-title">
              Registrations
              {stats.pendingRegistrations > 0 && (
                <span style={{ marginLeft: '0.4rem', fontSize: '0.725rem', color: '#fbbf24', background: 'rgba(245, 158, 11, 0.2)', padding: '0.1rem 0.35rem', borderRadius: '4px', fontWeight: 700 }}>
                  {stats.pendingRegistrations} Pending
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Total Announcements */}
        <div className="stat-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}>
            <Megaphone size={28} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : stats.totalAnnouncements}</div>
            <div className="stat-title">Announcements</div>
          </div>
        </div>
      </div>

      {/* Management Action Cards */}
      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-light)' }}>
        Management Actions
      </h2>
      <div className="quick-nav-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <Link to="/admin/users" className="quick-card" style={{ borderColor: 'rgba(139, 92, 246, 0.3)' }}>
          <Users size={30} style={{ color: 'var(--primary-purple)' }} />
          <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Manage Users</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            View all registered users, search profiles, block/unblock accounts, or delete users.
          </span>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary-purple)', fontSize: '0.85rem', fontWeight: 600 }}>
            Manage Users <ArrowRight size={14} />
          </div>
        </Link>

        <Link to="/admin/hackathons" className="quick-card" style={{ borderColor: 'rgba(6, 182, 212, 0.3)' }}>
          <Trophy size={30} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Manage Hackathons</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Add new hackathons, edit dates and prize pools, search entries, or remove hackathons.
          </span>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: 600 }}>
            Manage Hackathons <ArrowRight size={14} />
          </div>
        </Link>

        <Link to="/admin/registrations" className="quick-card" style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <ClipboardList size={30} style={{ color: '#10b981' }} />
          <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Hackathon Registrations</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Review student teams, approve/reject applications, view teammate rosters, and export CSV.
          </span>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#10b981', fontSize: '0.85rem', fontWeight: 600 }}>
            Manage Registrations <ArrowRight size={14} />
          </div>
        </Link>

        <Link to="/admin/announcements" className="quick-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <Megaphone size={30} style={{ color: '#ef4444' }} />
          <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Manage Announcements</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Broadcast real-time system notices, event deadlines, and updates directly to user dashboards.
          </span>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#ef4444', fontSize: '0.85rem', fontWeight: 600 }}>
            Manage Announcements <ArrowRight size={14} />
          </div>
        </Link>
      </div>

      {/* System Health Info */}
      <div className="card" style={{ padding: '1.5rem 2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={18} style={{ color: '#10b981' }} /> System Status & Database Metrics
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.9rem' }}>
          <div style={{ background: 'var(--bg-dark)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Backend Environment</span>
            <strong style={{ color: 'var(--text-light)' }}>Node.js + Express API</strong>
          </div>
          <div style={{ background: 'var(--bg-dark)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Database Driver</span>
            <strong style={{ color: '#10b981' }}>MongoDB (Connected)</strong>
          </div>
          <div style={{ background: 'var(--bg-dark)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Admin Privileges</span>
            <strong style={{ color: '#ef4444' }}>Full Control Enabled</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
