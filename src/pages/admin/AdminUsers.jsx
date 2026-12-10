import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Search, Ban, CheckCircle, Trash2, Shield, RefreshCw, AlertTriangle, X } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [deleteModalUser, setDeleteModalUser] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/users');
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch users:', err?.message || err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId) => {
    try {
      setActionLoadingId(userId);
      const res = await axios.put(`/api/users/${userId}/block`);
      if (res.data.success) {
        setMessage({ type: 'success', text: res.data.message });
        setUsers(users.map(u => u._id === userId ? { ...u, isBlocked: !u.isBlocked } : u));
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update user status' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteModalUser) return;
    try {
      setActionLoadingId(deleteModalUser._id);
      const res = await axios.delete(`/api/users/${deleteModalUser._id}`);
      if (res.data.success) {
        setMessage({ type: 'success', text: 'User account deleted successfully' });
        setUsers(users.filter(u => u._id !== deleteModalUser._id));
        setDeleteModalUser(null);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete user' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredUsers = users.filter(user => {
    const term = searchTerm.toLowerCase();
    const nameMatch = user.name?.toLowerCase().includes(term);
    const emailMatch = user.email?.toLowerCase().includes(term);
    const skillMatch = user.skills?.some(s => s.toLowerCase().includes(term));
    return nameMatch || emailMatch || skillMatch;
  });

  return (
    <div className="container">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Users size={28} style={{ color: 'var(--primary-purple)' }} /> Manage Registered Users
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Search, block/unblock, or delete registered user profiles from MongoDB
          </p>
        </div>
        <button onClick={fetchUsers} className="btn btn-secondary">
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {message && (
        <div style={{ 
          background: message.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: message.type === 'success' ? '#34d399' : '#f87171',
          border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`,
          padding: '0.85rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.75rem' }}
            placeholder="Search users by name, email, or skill (e.g. Zeyad, React, Node)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* User Table */}
      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading users from MongoDB database...
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No users match your search query.
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600 }}>User Profile</th>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email Address</th>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600 }}>Skills</th>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <img
                        src={u.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                        alt={u.name}
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-light)' }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {u._id}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ padding: '1rem 1.25rem', color: 'var(--accent-cyan)' }}>
                    {u.email}
                  </td>

                  <td style={{ padding: '1rem 1.25rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', maxWidth: '250px' }}>
                      {u.skills && u.skills.length > 0 ? (
                        u.skills.slice(0, 3).map((skill, idx) => (
                          <span key={idx} style={{ 
                            fontSize: '0.75rem', 
                            background: 'rgba(139, 92, 246, 0.15)', 
                            color: '#c084fc', 
                            padding: '0.15rem 0.5rem', 
                            borderRadius: '4px' 
                          }}>
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No skills listed</span>
                      )}
                      {u.skills && u.skills.length > 3 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>+{u.skills.length - 3}</span>
                      )}
                    </div>
                  </td>

                  <td style={{ padding: '1rem 1.25rem' }}>
                    {u.isBlocked ? (
                      <span style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.3rem', 
                        fontSize: '0.8rem', 
                        background: 'rgba(239, 68, 68, 0.15)', 
                        color: '#f87171', 
                        padding: '0.25rem 0.6rem', 
                        borderRadius: '50px',
                        fontWeight: 600,
                        border: '1px solid rgba(239, 68, 68, 0.3)'
                      }}>
                        <Ban size={13} /> Blocked
                      </span>
                    ) : (
                      <span style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.3rem', 
                        fontSize: '0.8rem', 
                        background: 'rgba(16, 185, 129, 0.15)', 
                        color: '#34d399', 
                        padding: '0.25rem 0.6rem', 
                        borderRadius: '50px',
                        fontWeight: 600,
                        border: '1px solid rgba(16, 185, 129, 0.3)'
                      }}>
                        <CheckCircle size={13} /> Active
                      </span>
                    )}
                  </td>

                  <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleToggleBlock(u._id)}
                        disabled={actionLoadingId === u._id}
                        className={`btn btn-sm ${u.isBlocked ? 'btn-secondary' : 'btn-secondary'}`}
                        title={u.isBlocked ? 'Unblock User' : 'Block User'}
                        style={{
                          borderColor: u.isBlocked ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)',
                          color: u.isBlocked ? '#34d399' : '#f87171'
                        }}
                      >
                        {u.isBlocked ? <CheckCircle size={14} /> : <Ban size={14} />}
                        <span>{u.isBlocked ? 'Unblock' : 'Block'}</span>
                      </button>

                      <button
                        onClick={() => setDeleteModalUser(u)}
                        disabled={actionLoadingId === u._id}
                        className="btn btn-danger btn-sm"
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteModalUser && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2rem', borderColor: '#ef4444' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <AlertTriangle size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: '0.5rem' }}>
                Delete User Account?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Are you sure you want to permanently remove <strong>{deleteModalUser.name}</strong> ({deleteModalUser.email})? This action cannot be undone.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setDeleteModalUser(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
              <button onClick={handleDeleteUser} className="btn btn-danger" style={{ flex: 1 }}>
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
