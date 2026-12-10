import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Search, Plus, Edit2, Trash2, Calendar, Users, DollarSign, X, Check, RefreshCw } from 'lucide-react';

export default function AdminHackathons() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState(null);
  const [deleteModalItem, setDeleteModalItem] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Form fields
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1000',
    prize: '$10,000 USD',
    date: 'Sep 15 - Sep 17, 2026',
    teamSize: '1 - 4 Members',
    difficulty: 'All Levels',
    organizer: 'HackHive Admin',
    tags: 'React, Node.js, AI'
  });

  useEffect(() => {
    fetchHackathons();
  }, []);

  const fetchHackathons = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/hackathons');
      if (res.data.success) {
        setHackathons(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch hackathons:', err?.message || err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingHackathon(null);
    setFormData({
      title: '',
      description: '',
      banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1000',
      prize: '$10,000 USD',
      date: 'Oct 10 - Oct 12, 2026',
      teamSize: '1 - 4 Members',
      difficulty: 'All Levels',
      organizer: 'HackHive Admin',
      tags: 'React, Node.js, MongoDB'
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (h) => {
    setEditingHackathon(h);
    setFormData({
      title: h.title || '',
      description: h.description || '',
      banner: h.banner || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1000',
      prize: h.prize || '$10,000 USD',
      date: h.date || '',
      teamSize: h.teamSize || '1 - 4 Members',
      difficulty: h.difficulty || 'All Levels',
      organizer: h.organizer || 'HackHive Admin',
      tags: Array.isArray(h.tags) ? h.tags.join(', ') : (h.tags || '')
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const payload = {
        ...formData,
        tags: typeof formData.tags === 'string' 
          ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) 
          : formData.tags
      };

      if (editingHackathon) {
        const res = await axios.put(`/api/hackathons/${editingHackathon._id}`, payload);
        if (res.data.success) {
          setMessage({ type: 'success', text: 'Hackathon updated successfully!' });
          fetchHackathons();
          setModalOpen(false);
        }
      } else {
        const res = await axios.post('/api/hackathons', payload);
        if (res.data.success) {
          setMessage({ type: 'success', text: 'New Hackathon created successfully!' });
          fetchHackathons();
          setModalOpen(false);
        }
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save hackathon' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModalItem) return;
    try {
      setActionLoading(true);
      const res = await axios.delete(`/api/hackathons/${deleteModalItem._id}`);
      if (res.data.success) {
        setMessage({ type: 'success', text: 'Hackathon deleted successfully!' });
        setHackathons(hackathons.filter(h => h._id !== deleteModalItem._id));
        setDeleteModalItem(null);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete hackathon' });
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = hackathons.filter(h => {
    const term = searchTerm.toLowerCase();
    return (
      h.title?.toLowerCase().includes(term) ||
      h.description?.toLowerCase().includes(term) ||
      h.organizer?.toLowerCase().includes(term) ||
      h.tags?.some(t => t.toLowerCase().includes(term))
    );
  });

  return (
    <div className="container">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Trophy size={28} style={{ color: 'var(--accent-cyan)' }} /> Manage Hackathons
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Add, edit, or delete hackathon events in the MongoDB database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={fetchHackathons} className="btn btn-secondary">
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button onClick={handleOpenAddModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Add Hackathon</span>
          </button>
        </div>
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
            placeholder="Search hackathons by title, description, tags, or organizer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Hackathons Table / Grid */}
      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading hackathons from MongoDB database...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No hackathons found matching search query.
        </div>
      ) : (
        <div className="hackathon-grid">
          {filtered.map((h) => (
            <div key={h._id} className="card hackathon-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', height: '160px', overflow: 'hidden', borderRadius: '8px 8px 0 0', margin: '-1.5rem -1.5rem 1rem -1.5rem' }}>
                <img
                  src={h.banner}
                  alt={h.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span className="badge badge-purple" style={{ position: 'absolute', top: '10px', right: '10px' }}>
                  {h.difficulty}
                </span>
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: '0.5rem' }}>
                {h.title}
              </h3>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {h.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={14} style={{ color: 'var(--accent-cyan)' }} /> {h.date}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <DollarSign size={14} style={{ color: '#10b981' }} /> Prize Pool: <strong style={{ color: '#10b981' }}>{h.prize}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Users size={14} style={{ color: 'var(--primary-purple)' }} /> Registered: {h.registeredUsersCount || 0} participants
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  onClick={() => handleOpenEditModal(h)}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={() => setDeleteModalItem(h)}
                  className="btn btn-danger btn-sm"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem',
          overflowY: 'auto'
        }}>
          <div className="card" style={{ maxWidth: '600px', width: '100%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-light)' }}>
                {editingHackathon ? 'Edit Hackathon' : 'Create New Hackathon'}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. AI & Web3 Global Innovation Hackathon"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the hackathon theme, goals, and tracks..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Prize Pool *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.prize}
                    onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                    placeholder="e.g. $15,000 USD"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Dates *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    placeholder="e.g. Oct 15 - Oct 18, 2026"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Difficulty Level</label>
                  <select
                    className="form-control"
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Team Size</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.teamSize}
                    onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })}
                    placeholder="e.g. 1 - 4 Members"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Banner Image URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.banner}
                  onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="React, Node.js, AI, Web3"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : editingHackathon ? 'Update Hackathon' : 'Create Hackathon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalItem && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2rem', borderColor: '#ef4444' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: '0.5rem' }}>
              Delete Hackathon?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Are you sure you want to delete <strong>"{deleteModalItem.title}"</strong>?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => setDeleteModalItem(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
              <button onClick={handleDelete} className="btn btn-danger" style={{ flex: 1 }} disabled={actionLoading}>
                {actionLoading ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
