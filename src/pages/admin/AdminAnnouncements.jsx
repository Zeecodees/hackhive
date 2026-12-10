import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Megaphone, Plus, Edit2, Trash2, Tag, Calendar, AlertCircle, X, Check, RefreshCw } from 'lucide-react';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteModalItem, setDeleteModalItem] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'System Notice',
    isImportant: false
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/announcements');
      if (res.data.success) {
        setAnnouncements(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch announcements:', err?.message || err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      content: '',
      category: 'System Notice',
      isImportant: false
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      content: item.content || '',
      category: item.category || 'System Notice',
      isImportant: !!item.isImportant
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      if (editingItem) {
        const res = await axios.put(`/api/announcements/${editingItem._id}`, formData);
        if (res.data.success) {
          setMessage({ type: 'success', text: 'Announcement updated successfully!' });
          fetchAnnouncements();
          setModalOpen(false);
        }
      } else {
        const res = await axios.post('/api/announcements', formData);
        if (res.data.success) {
          setMessage({ type: 'success', text: 'New announcement published successfully!' });
          fetchAnnouncements();
          setModalOpen(false);
        }
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save announcement' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModalItem) return;
    try {
      setActionLoading(true);
      const res = await axios.delete(`/api/announcements/${deleteModalItem._id}`);
      if (res.data.success) {
        setMessage({ type: 'success', text: 'Announcement deleted successfully!' });
        setAnnouncements(announcements.filter(a => a._id !== deleteModalItem._id));
        setDeleteModalItem(null);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete announcement' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Megaphone size={28} style={{ color: '#ef4444' }} /> Manage Announcements
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Broadcast real-time system notices, schedule updates, and hackathon alerts to user homepages
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={fetchAnnouncements} className="btn btn-secondary">
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button onClick={handleOpenAddModal} className="btn btn-danger">
            <Plus size={18} />
            <span>Post Announcement</span>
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

      {/* Announcements List */}
      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading announcements from MongoDB...
        </div>
      ) : announcements.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No announcements published yet. Click "Post Announcement" to broadcast one!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {announcements.map((a) => (
            <div 
              key={a._id} 
              className="card" 
              style={{ 
                padding: '1.5rem', 
                borderColor: a.isImportant ? 'rgba(239, 68, 68, 0.5)' : 'var(--border-color)',
                background: a.isImportant ? 'rgba(239, 68, 68, 0.05)' : 'var(--card-bg)'
              }}
            >
              <div className="flex-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {a.isImportant && (
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 800, 
                      color: '#f87171', 
                      background: 'rgba(239, 68, 68, 0.2)', 
                      padding: '0.2rem 0.6rem', 
                      borderRadius: '4px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      border: '1px solid rgba(239, 68, 68, 0.4)'
                    }}>
                      <AlertCircle size={12} /> HIGH PRIORITY
                    </span>
                  )}
                  <span className="badge badge-purple" style={{ fontSize: '0.75rem' }}>
                    {a.category || 'Notice'}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={13} /> {a.date || new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleOpenEditModal(a)} className="btn btn-secondary btn-sm" title="Edit Announcement">
                    <Edit2 size={14} /> <span>Edit</span>
                  </button>
                  <button onClick={() => setDeleteModalItem(a)} className="btn btn-danger btn-sm" title="Delete Announcement">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: '0.5rem' }}>
                {a.title}
              </h3>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                {a.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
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
          <div className="card" style={{ maxWidth: '550px', width: '100%', padding: '2rem' }}>
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-light)' }}>
                {editingItem ? 'Edit Announcement' : 'New Announcement'}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Announcement Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. 📢 Hackathon Submissions Deadline Extended!"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="System Notice">System Notice</option>
                  <option value="Hackathon News">Hackathon News</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="General Announcement">General Announcement</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Content *</label>
                <textarea
                  className="form-control"
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Enter full announcement message for student dashboard..."
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <input
                  type="checkbox"
                  id="isImportantCheck"
                  checked={formData.isImportant}
                  onChange={(e) => setFormData({ ...formData, isImportant: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: '#ef4444', cursor: 'pointer' }}
                />
                <label htmlFor="isImportantCheck" style={{ color: 'var(--text-light)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  Mark as High Priority / Urgent
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger" disabled={actionLoading}>
                  {actionLoading ? 'Publishing...' : editingItem ? 'Update Announcement' : 'Publish Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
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
              Delete Announcement?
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
