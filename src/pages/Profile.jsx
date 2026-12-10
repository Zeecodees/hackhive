import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  Edit,
  Github,
  Globe,
  Save,
  X,
  Check,
  User as UserIcon
} from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useContext(AuthContext);

  const [allUsers, setAllUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(user);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    skills: '',
    github: '',
    portfolio: '',
    profilePicture: ''
  });

  const [alertMsg, setAlertMsg] = useState('');

  useEffect(() => {
    fetchAllUserProfiles();
  }, []);

  useEffect(() => {
    if (user) {
      setSelectedUser(user);
      populateEditForm(user);
    }
  }, [user]);

  const populateEditForm = (u) => {
    setEditForm({
      name: u?.name || '',
      bio: u?.bio || '',
      skills: Array.isArray(u?.skills)
        ? u.skills.join(', ')
        : u?.skills || '',
      github: u?.github || '',
      portfolio: u?.portfolio || '',
      profilePicture: u?.profilePicture || ''
    });
  };

  const fetchAllUserProfiles = async () => {
    try {
      const res = await axios.get('/api/users');
      if (res.data.success) {
        setAllUsers(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load user profiles:', err?.message || err);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const targetUserId = user?._id || selectedUser?._id;
    if (!targetUserId) return;

    try {
      setLoading(true);
      const res = await axios.put(`/api/users/${targetUserId}`, editForm);
      if (res.data.success) {
        const updated = res.data.data;
        setSelectedUser(updated);
        updateUser(updated);
        setAlertMsg('Profile updated successfully!');
        setIsEditing(false);
        fetchAllUserProfiles();
        setTimeout(() => setAlertMsg(''), 4000);
      }
    } catch (err) {
      setAlertMsg('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const displayUser = selectedUser || user || {
    name: 'Zeyad Shaikh',
    email: 'zeyad11277@hackhive.edu',
    bio: 'Full Stack Developer passionate about competitive programming, AI, and hackathons.',
    skills: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    github: 'https://github.com',
    portfolio: 'https://portfolio.dev',
    profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
  };

  const isSelf = (!selectedUser && !!user) || (selectedUser?._id === user?._id);

  return (
    <div className="container main-content" style={{ paddingBottom: '3rem' }}>
      {/* Header */}
      <div 
        style={{ 
          marginBottom: '1.5rem', 
          paddingBottom: '1rem', 
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h1 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>
            Developer Profile
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
            Manage identity, track achievements, and explore student members.
          </p>
        </div>

        {isSelf && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              populateEditForm(user);
              setIsEditing(!isEditing);
            }}
          >
            <Edit size={14} />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        )}
      </div>

      {alertMsg && (
        <div className="alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <Check size={16} />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* Main Profile Info Card */}
      <div 
        className="card" 
        style={{ 
          padding: '1.5rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1.5rem', 
          marginBottom: '1.5rem',
          flexWrap: 'wrap'
        }}
      >
        <img
          src={displayUser.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
          alt={displayUser.name}
          style={{ width: '84px', height: '84px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-color)' }}
        />

        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
              {displayUser.name}
            </h2>
            <span className="badge badge-purple" style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>
              {displayUser.role || 'Student'}
            </span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem', lineHeight: 1.5, maxWidth: '640px' }}>
            {displayUser.bio || 'Developer at HackHive.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem', fontSize: '0.8125rem' }}>
            {displayUser.github && (
              <a href={displayUser.github} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Github size={14} />
                <span>GitHub</span>
              </a>
            )}
            {displayUser.portfolio && (
              <a href={displayUser.portfolio} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-cyan)' }}>
                <Globe size={14} />
                <span>Portfolio</span>
              </a>
            )}
          </div>

          {/* Skills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', marginRight: '0.25rem' }}>
              Skills:
            </span>
            {displayUser.skills && displayUser.skills.length > 0 ? (
              displayUser.skills.map((skill, i) => (
                <span key={i} className="tag-pill" style={{ fontSize: '0.725rem', padding: '0.15rem 0.45rem' }}>
                  {skill}
                </span>
              ))
            ) : (
              <span className="tag-pill">JavaScript</span>
            )}
          </div>
        </div>
      </div>

      {/* Edit Form */}
      {isEditing && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.75rem', borderLeft: '3px solid var(--primary-purple)' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Edit size={16} className="brand-purple" /> Edit Profile Details
          </h2>

          <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Profile Image URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={editForm.profilePicture}
                  onChange={(e) => setEditForm({ ...editForm, profilePicture: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Bio</label>
              <textarea
                className="form-control"
                rows="2"
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Skills (comma-separated)</label>
              <input
                type="text"
                className="form-control"
                value={editForm.skills}
                onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                placeholder="ReactJS, Node.js, Python, SQL"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">GitHub URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={editForm.github}
                  onChange={(e) => setEditForm({ ...editForm, github: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Portfolio URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={editForm.portfolio}
                  onChange={(e) => setEditForm({ ...editForm, portfolio: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>
                <X size={14} /> Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                <Save size={14} />
                <span>{loading ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Community Members List */}
      <div>
        <div style={{ marginBottom: '0.85rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 0.15rem 0' }}>
            Campus Developers
          </h2>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.8125rem', margin: 0 }}>
            Connect with students across HackHive.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' }}>
          {allUsers.map((u) => (
            <div
              key={u._id}
              className="card"
              style={{
                padding: '0.85rem 1rem',
                cursor: 'pointer',
                borderLeft: selectedUser?._id === u._id ? '3px solid var(--accent-cyan)' : '1px solid var(--border-color)',
                backgroundColor: selectedUser?._id === u._id ? 'var(--bg-card-hover)' : 'var(--bg-card)'
              }}
              onClick={() => {
                setSelectedUser(u);
                setIsEditing(false);
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img
                  src={u.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                  alt={u.name}
                  style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ minWidth: 0 }}>
                  <h4 style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-main)', margin: 0 }}>
                    {u.name}
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {u.bio || 'Student developer'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}