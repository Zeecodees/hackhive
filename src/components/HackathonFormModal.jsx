import React, { useState, useEffect } from 'react';
import { X, Trophy, Calendar, Users, Award, Image, AlignLeft } from 'lucide-react';

export default function HackathonFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    banner: '',
    prize: '',
    date: '',
    teamSize: '1-4 Members',
    difficulty: 'Intermediate',
    organizer: 'HackHive Community',
    tags: 'React, Node, MongoDB'
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        banner: initialData.banner || '',
        prize: initialData.prize || '',
        date: initialData.date || '',
        teamSize: initialData.teamSize || '1-4 Members',
        difficulty: initialData.difficulty || 'Intermediate',
        organizer: initialData.organizer || 'HackHive Community',
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : (initialData.tags || '')
      });
    } else {
      setFormData({
        title: '',
        description: '',
        banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800',
        prize: '$5,000 Pool',
        date: 'Oct 20 - Oct 22, 2026',
        teamSize: '2-4 Members',
        difficulty: 'Intermediate',
        organizer: 'HackHive Community',
        tags: 'Web3, AI, FullStack'
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award className="brand-purple" size={24} />
            {initialData ? 'Edit Hackathon' : 'Add New Hackathon'}
          </h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Hackathon Title *</label>
            <input 
              type="text" 
              name="title" 
              className="form-control" 
              value={formData.title} 
              onChange={handleChange} 
              required 
              placeholder="e.g. Smart India Hackathon"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea 
              name="description" 
              className="form-control" 
              value={formData.description} 
              onChange={handleChange} 
              required 
              rows={3}
              placeholder="Detailed overview of the hackathon..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Prize Pool *</label>
              <input 
                type="text" 
                name="prize" 
                className="form-control" 
                value={formData.prize} 
                onChange={handleChange} 
                required 
                placeholder="e.g. $10,000 / ₹1,00,000"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date *</label>
              <input 
                type="text" 
                name="date" 
                className="form-control" 
                value={formData.date} 
                onChange={handleChange} 
                required 
                placeholder="e.g. Sep 15 - Sep 17, 2026"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Team Size</label>
              <input 
                type="text" 
                name="teamSize" 
                className="form-control" 
                value={formData.teamSize} 
                onChange={handleChange} 
                placeholder="e.g. 1-4 Members"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Difficulty</label>
              <select 
                name="difficulty" 
                className="form-control" 
                value={formData.difficulty} 
                onChange={handleChange}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Banner Image URL</label>
            <input 
              type="text" 
              name="banner" 
              className="form-control" 
              value={formData.banner} 
              onChange={handleChange} 
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma separated)</label>
            <input 
              type="text" 
              name="tags" 
              className="form-control" 
              value={formData.tags} 
              onChange={handleChange} 
              placeholder="React, AI, Node.js"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialData ? 'Save Changes' : 'Create Hackathon'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
