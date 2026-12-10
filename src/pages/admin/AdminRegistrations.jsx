import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  ClipboardList,
  Search,
  Filter,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Trophy,
  GraduationCap,
  Mail,
  Calendar,
  X,
  ChevronDown,
  Building,
  FileText
} from 'lucide-react';

export default function AdminRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    byHackathon: []
  });
  const [hackathonsList, setHackathonsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [hackathonFilter, setHackathonFilter] = useState('all');
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchRegistrations();
    fetchStats();
    fetchHackathons();
  }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/registrations');
      if (res.data.success) {
        setRegistrations(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch registrations:', err?.message || err);
      setMessage({ type: 'error', text: 'Failed to load hackathon registrations.' });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const res = await axios.get('/api/admin/registrations/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch registration stats:', err?.message || err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchHackathons = async () => {
    try {
      const res = await axios.get('/api/hackathons');
      if (res.data.success) {
        setHackathonsList(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch hackathons list:', err?.message || err);
    }
  };

  const handleUpdateStatus = async (registrationId, newStatus) => {
    try {
      setActionLoading(true);
      const res = await axios.patch(`/api/admin/registrations/${registrationId}/status`, {
        status: newStatus
      });

      if (res.data.success) {
        // Update local list
        setRegistrations((prev) =>
          prev.map((reg) =>
            reg._id === registrationId ? { ...reg, status: newStatus, updatedAt: new Date().toISOString() } : reg
          )
        );

        // Update selected modal if open
        if (selectedRegistration && selectedRegistration._id === registrationId) {
          setSelectedRegistration((prev) => ({ ...prev, status: newStatus }));
        }

        setMessage({
          type: 'success',
          text: `Registration status successfully updated to ${newStatus}.`
        });

        // Refresh stats
        fetchStats();
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update registration status.'
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Filter registrations based on search, status, and hackathon
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      // Status filter
      if (statusFilter !== 'all' && reg.status !== statusFilter) {
        return false;
      }

      // Hackathon filter
      if (hackathonFilter !== 'all') {
        const regHackathonId = typeof reg.hackathonId === 'object' ? reg.hackathonId?._id : reg.hackathonId;
        if (regHackathonId !== hackathonFilter) {
          return false;
        }
      }

      // Search term
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        const hackTitle = (reg.hackathonTitle || reg.hackathonId?.title || '').toLowerCase();
        const teamName = (reg.teamName || '').toLowerCase();
        const leaderName = (reg.teamLeaderName || '').toLowerCase();
        const leaderEmail = (reg.teamLeaderEmail || '').toLowerCase();
        const college = (reg.college || '').toLowerCase();

        return (
          hackTitle.includes(term) ||
          teamName.includes(term) ||
          leaderName.includes(term) ||
          leaderEmail.includes(term) ||
          college.includes(term) ||
          reg._id.toLowerCase().includes(term)
        );
      }

      return true;
    });
  }, [registrations, statusFilter, hackathonFilter, searchTerm]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#34d399',
              border: '1px solid rgba(16, 185, 129, 0.35)'
            }}
          >
            <CheckCircle2 size={12} /> Approved
          </span>
        );
      case 'Rejected':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.35)'
            }}
          >
            <XCircle size={12} /> Rejected
          </span>
        );
      case 'Pending':
      default:
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#fbbf24',
              border: '1px solid rgba(245, 158, 11, 0.35)'
            }}
          >
            <Clock size={12} /> Pending
          </span>
        );
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      {/* Page Header */}
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(139, 92, 246, 0.15)',
              padding: '0.25rem 0.75rem',
              borderRadius: '50px',
              color: 'var(--accent-cyan)',
              fontSize: '0.825rem',
              fontWeight: 600,
              marginBottom: '0.5rem',
              border: '1px solid rgba(139, 92, 246, 0.3)'
            }}
          >
            <ClipboardList size={14} /> Student Hackathon Registrations
          </div>
          <h1 className="page-title" style={{ marginBottom: '0.35rem' }}>
            Hackathon Registrations Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', maxWidth: '680px', margin: 0 }}>
            Review, verify, and approve student team registrations submitted to individual hackathons.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              fetchRegistrations();
              fetchStats();
            }}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RefreshCw size={15} className={loading || statsLoading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Alert Message Banner */}
      {message && (
        <div
          style={{
            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: message.type === 'success' ? '#34d399' : '#f87171',
            border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`,
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.9rem'
          }}
        >
          <span>{message.text}</span>
          <button
            onClick={() => setMessage(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* 4 Statistics Cards */}
      <div
        className="stats-grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
          marginBottom: '1.75rem'
        }}
      >
        {/* Total Registrations */}
        <div className="stat-card" style={{ borderColor: 'rgba(139, 92, 246, 0.35)', padding: '1.1rem 1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.2)', color: 'var(--primary-purple)' }}>
            <ClipboardList size={24} />
          </div>
          <div>
            <div className="stat-val" style={{ fontSize: '1.5rem' }}>
              {statsLoading ? '...' : stats.total}
            </div>
            <div className="stat-title" style={{ fontSize: '0.8rem' }}>Total Registrations</div>
          </div>
        </div>

        {/* Pending Registrations */}
        <div className="stat-card" style={{ borderColor: 'rgba(245, 158, 11, 0.35)', padding: '1.1rem 1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-val" style={{ fontSize: '1.5rem', color: '#fbbf24' }}>
              {statsLoading ? '...' : stats.pending}
            </div>
            <div className="stat-title" style={{ fontSize: '0.8rem' }}>Pending Review</div>
          </div>
        </div>

        {/* Approved Registrations */}
        <div className="stat-card" style={{ borderColor: 'rgba(16, 185, 129, 0.35)', padding: '1.1rem 1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div className="stat-val" style={{ fontSize: '1.5rem', color: '#34d399' }}>
              {statsLoading ? '...' : stats.approved}
            </div>
            <div className="stat-title" style={{ fontSize: '0.8rem' }}>Approved Teams</div>
          </div>
        </div>

        {/* Rejected Registrations */}
        <div className="stat-card" style={{ borderColor: 'rgba(239, 68, 68, 0.35)', padding: '1.1rem 1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}>
            <XCircle size={24} />
          </div>
          <div>
            <div className="stat-val" style={{ fontSize: '1.5rem', color: '#f87171' }}>
              {statsLoading ? '...' : stats.rejected}
            </div>
            <div className="stat-title" style={{ fontSize: '0.8rem' }}>Rejected Applications</div>
          </div>
        </div>
      </div>

      {/* Per-Hackathon Breakdown Badges */}
      {stats.byHackathon && stats.byHackathon.length > 0 && (
        <div
          className="card"
          style={{
            padding: '0.85rem 1.25rem',
            marginBottom: '1.5rem',
            background: 'rgba(20, 24, 38, 0.6)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Trophy size={14} className="brand-cyan" />
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Registrations by Hackathon:
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {stats.byHackathon.map((item) => (
              <button
                key={item._id}
                onClick={() => setHackathonFilter(hackathonFilter === item._id ? 'all' : item._id)}
                style={{
                  background: hackathonFilter === item._id ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${hackathonFilter === item._id ? 'var(--accent-cyan)' : 'var(--border-color)'}`,
                  color: hackathonFilter === item._id ? 'var(--accent-cyan)' : 'var(--text-main)',
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{item.hackathonTitle || 'Hackathon'}</span>
                <span
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    padding: '0.1rem 0.4rem',
                    borderRadius: '4px',
                    fontSize: '0.725rem',
                    fontWeight: 700
                  }}
                >
                  {item.total}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div
        className="card"
        style={{
          padding: '1rem',
          marginBottom: '1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.75rem',
          alignItems: 'center'
        }}
      >
        {/* Search input */}
        <div style={{ position: 'relative', gridColumn: 'span 2' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
            placeholder="Search by team, leader name, email, college, or hackathon..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Hackathon Filter Dropdown */}
        <div>
          <select
            className="form-control"
            value={hackathonFilter}
            onChange={(e) => setHackathonFilter(e.target.value)}
            style={{ fontSize: '0.875rem' }}
          >
            <option value="all">All Hackathons</option>
            {hackathonsList.map((h) => (
              <option key={h._id} value={h._id}>
                {h.title}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter Dropdown */}
        <div>
          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ fontSize: '0.875rem' }}
          >
            <option value="all">All Statuses ({registrations.length})</option>
            <option value="Pending">Pending ({stats.pending})</option>
            <option value="Approved">Approved ({stats.approved})</option>
            <option value="Rejected">Rejected ({stats.rejected})</option>
          </select>
        </div>
      </div>

      {/* Registrations Table */}
      {loading ? (
        <div className="card" style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <RefreshCw size={24} className="spin" style={{ margin: '0 auto 0.75rem auto' }} />
          <div>Loading registrations from MongoDB Atlas...</div>
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <ClipboardList size={32} style={{ margin: '0 auto 0.75rem auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-light)', marginBottom: '0.35rem' }}>
            No Registrations Found
          </h3>
          <p style={{ fontSize: '0.875rem', margin: 0 }}>
            {searchTerm || statusFilter !== 'all' || hackathonFilter !== 'all'
              ? 'No registration records match your filter criteria.'
              : 'No student registrations have been submitted yet.'}
          </p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.875rem',
              minWidth: '950px'
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  background: 'rgba(255, 255, 255, 0.02)'
                }}
              >
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>ID</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Hackathon</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Team Name</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Team Leader</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>College</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'center' }}>
                  Size
                </th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Registered Date</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'right' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map((reg) => {
                const hackTitle = reg.hackathonTitle || reg.hackathonId?.title || 'Hackathon';
                return (
                  <tr
                    key={reg._id}
                    style={{
                      borderBottom: '1px solid var(--border-color)',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Registration ID */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.78rem',
                          background: 'rgba(255,255,255,0.06)',
                          padding: '0.2rem 0.45rem',
                          borderRadius: '4px',
                          color: 'var(--accent-cyan)'
                        }}
                        title={reg._id}
                      >
                        #{reg._id.slice(-6)}
                      </span>
                    </td>

                    {/* Hackathon Name */}
                    <td style={{ padding: '0.85rem 1rem', maxWidth: '200px' }}>
                      <div
                        style={{
                          fontWeight: 600,
                          color: 'var(--text-light)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        title={hackTitle}
                      >
                        {hackTitle}
                      </div>
                    </td>

                    {/* Team Name */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-light)' }}>
                        {reg.teamName}
                      </div>
                    </td>

                    {/* Team Leader & Email */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-light)' }}>
                        {reg.teamLeaderName}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                        {reg.teamLeaderEmail}
                      </div>
                    </td>

                    {/* College */}
                    <td style={{ padding: '0.85rem 1rem', maxWidth: '170px' }}>
                      <div
                        style={{
                          fontSize: '0.825rem',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        title={reg.college}
                      >
                        {reg.college}
                      </div>
                    </td>

                    {/* Team Size */}
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          background: 'rgba(139, 92, 246, 0.12)',
                          color: 'var(--primary-purple)',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                          fontWeight: 700,
                          fontSize: '0.8rem'
                        }}
                      >
                        <Users size={12} />
                        {reg.teamSize || (reg.teammates?.length ? reg.teammates.length + 1 : 1)}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                      {new Date(reg.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>

                    {/* Status Badge */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      {getStatusBadge(reg.status)}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <button
                          onClick={() => setSelectedRegistration(reg)}
                          className="btn btn-secondary btn-sm"
                          style={{
                            padding: '0.35rem 0.65rem',
                            fontSize: '0.78rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem'
                          }}
                          title="View Details"
                        >
                          <Eye size={13} /> Details
                        </button>

                        {/* Quick Action Toggle */}
                        {reg.status !== 'Approved' && (
                          <button
                            onClick={() => handleUpdateStatus(reg._id, 'Approved')}
                            disabled={actionLoading}
                            className="btn btn-sm"
                            style={{
                              padding: '0.35rem 0.55rem',
                              fontSize: '0.75rem',
                              background: 'rgba(16, 185, 129, 0.15)',
                              color: '#34d399',
                              border: '1px solid rgba(16, 185, 129, 0.35)'
                            }}
                            title="Approve Registration"
                          >
                            <CheckCircle2 size={13} />
                          </button>
                        )}

                        {reg.status !== 'Rejected' && (
                          <button
                            onClick={() => handleUpdateStatus(reg._id, 'Rejected')}
                            disabled={actionLoading}
                            className="btn btn-sm"
                            style={{
                              padding: '0.35rem 0.55rem',
                              fontSize: '0.75rem',
                              background: 'rgba(239, 68, 68, 0.15)',
                              color: '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.35)'
                            }}
                            title="Reject Registration"
                          >
                            <XCircle size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Registration Details Modal */}
      {selectedRegistration && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(10, 14, 23, 0.82)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
          onClick={() => setSelectedRegistration(null)}
        >
          <div
            className="card"
            style={{
              maxWidth: '680px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '1.75rem',
              backgroundColor: '#121624',
              borderColor: 'rgba(139, 92, 246, 0.4)',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '0.78rem',
                      background: 'rgba(255,255,255,0.08)',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      color: 'var(--accent-cyan)'
                    }}
                  >
                    ID: {selectedRegistration._id}
                  </span>
                  {getStatusBadge(selectedRegistration.status)}
                </div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-light)', margin: 0 }}>
                  Team: {selectedRegistration.teamName}
                </h2>
              </div>
              <button
                onClick={() => setSelectedRegistration(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  borderRadius: '6px',
                  padding: '0.4rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Section 1: Hackathon Information */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--accent-cyan)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Trophy size={14} /> Hackathon Information
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: '0.35rem' }}>
                {selectedRegistration.hackathonTitle || selectedRegistration.hackathonId?.title || 'Hackathon Event'}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '0.65rem',
                  fontSize: '0.825rem',
                  color: 'var(--text-muted)'
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-dim)' }}>Hackathon ID: </span>
                  <span style={{ fontFamily: 'monospace' }}>
                    {typeof selectedRegistration.hackathonId === 'object'
                      ? selectedRegistration.hackathonId?._id
                      : selectedRegistration.hackathonId}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)' }}>Date: </span>
                  <span>{selectedRegistration.hackathonId?.date || 'Scheduled'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)' }}>Prize: </span>
                  <span style={{ color: '#10b981', fontWeight: 600 }}>
                    {selectedRegistration.hackathonId?.prize || 'Event Prizes'}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 2: Team Details */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--primary-purple)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Users size={14} /> Team & Member Information
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.85rem',
                  marginBottom: '1rem'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                    College / University
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Building size={14} style={{ color: 'var(--accent-cyan)' }} />
                    {selectedRegistration.college}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                    Total Team Size
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Users size={14} style={{ color: 'var(--primary-purple)' }} />
                    {selectedRegistration.teamSize || 1} Member(s)
                  </div>
                </div>
              </div>

              {/* Team Leader */}
              <div
                style={{
                  background: 'rgba(139, 92, 246, 0.08)',
                  border: '1px solid rgba(139, 92, 246, 0.25)',
                  borderRadius: '6px',
                  padding: '0.75rem',
                  marginBottom: '0.85rem'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-purple)', marginBottom: '0.25rem' }}>
                  TEAM LEADER
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-light)' }}>
                    {selectedRegistration.teamLeaderName}
                  </div>
                  <div style={{ fontSize: '0.825rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Mail size={13} /> {selectedRegistration.teamLeaderEmail}
                  </div>
                </div>
              </div>

              {/* Teammates List */}
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Teammates ({selectedRegistration.teammates?.length || 0})
                </div>
                {selectedRegistration.teammates && selectedRegistration.teammates.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {selectedRegistration.teammates.map((member, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.5rem 0.75rem',
                          background: 'rgba(255, 255, 255, 0.03)',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.85rem'
                        }}
                      >
                        <div style={{ fontWeight: 600, color: 'var(--text-light)' }}>
                          {idx + 1}. {member.name}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Mail size={12} /> {member.email}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    Solo registration — no additional teammates.
                  </div>
                )}
              </div>

              {/* Project Description */}
              {selectedRegistration.projectDescription && (
                <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <FileText size={13} /> Project Concept / Description
                  </div>
                  <p style={{ color: 'var(--text-main)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>
                    {selectedRegistration.projectDescription}
                  </p>
                </div>
              )}
            </div>

            {/* Submission Metadata */}
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Registered: {new Date(selectedRegistration.createdAt).toLocaleString()}</span>
              <span>Updated: {new Date(selectedRegistration.updatedAt || selectedRegistration.createdAt).toLocaleString()}</span>
            </div>

            {/* Section 3: Status Controls */}
            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}
            >
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Update Registration Status:
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleUpdateStatus(selectedRegistration._id, 'Approved')}
                  disabled={actionLoading || selectedRegistration.status === 'Approved'}
                  className="btn btn-sm"
                  style={{
                    background: selectedRegistration.status === 'Approved' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(16, 185, 129, 0.15)',
                    color: '#34d399',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    cursor: selectedRegistration.status === 'Approved' ? 'default' : 'pointer'
                  }}
                >
                  <CheckCircle2 size={14} /> Approve
                </button>

                <button
                  onClick={() => handleUpdateStatus(selectedRegistration._id, 'Rejected')}
                  disabled={actionLoading || selectedRegistration.status === 'Rejected'}
                  className="btn btn-sm"
                  style={{
                    background: selectedRegistration.status === 'Rejected' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    cursor: selectedRegistration.status === 'Rejected' ? 'default' : 'pointer'
                  }}
                >
                  <XCircle size={14} /> Reject
                </button>

                <button
                  onClick={() => handleUpdateStatus(selectedRegistration._id, 'Pending')}
                  disabled={actionLoading || selectedRegistration.status === 'Pending'}
                  className="btn btn-sm"
                  style={{
                    background: selectedRegistration.status === 'Pending' ? 'rgba(245, 158, 11, 0.35)' : 'rgba(245, 158, 11, 0.15)',
                    color: '#fbbf24',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    cursor: selectedRegistration.status === 'Pending' ? 'default' : 'pointer'
                  }}
                >
                  <Clock size={14} /> Set Pending
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
