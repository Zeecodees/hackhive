import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Trophy, Users, Edit, Trash2, ArrowRight } from 'lucide-react';

export default function HackathonCard({ hackathon, onEdit, onDelete }) {
  const navigate = useNavigate();

  const handleCardClick = (e) => {
    // Prevent navigation if user clicked on action buttons
    if (e.target.closest('.action-btn')) return;
    navigate(`/hackathons/${hackathon._id}`);
  };

  return (
    <div className="card hackathon-card" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
      <div className="hackathon-banner-wrapper">
        <img 
          src={hackathon.banner || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800'} 
          alt={hackathon.title} 
          className="hackathon-banner"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800';
          }}
        />
        <span className="difficulty-badge">{hackathon.difficulty || 'All Levels'}</span>
      </div>

      <div className="hackathon-content">
        <h3 className="hackathon-title">{hackathon.title}</h3>
        <p className="hackathon-desc">{hackathon.description}</p>

        <div className="hackathon-meta-list">
          <div className="meta-item">
            <span className="meta-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Trophy size={14} className="brand-cyan" /> Prize:
            </span>
            <span className="meta-val meta-prize">{hackathon.prize}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Calendar size={14} /> Date:
            </span>
            <span className="meta-val">{hackathon.date}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Users size={14} /> Team Size:
            </span>
            <span className="meta-val">{hackathon.teamSize}</span>
          </div>
        </div>

        <div className="hackathon-actions">
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={() => navigate(`/hackathons/${hackathon._id}`)}
            style={{ flex: 1 }}
          >
            <span>Details</span>
            <ArrowRight size={14} />
          </button>

          {onEdit && (
            <button 
              className="btn btn-secondary btn-sm action-btn" 
              onClick={(e) => { e.stopPropagation(); onEdit(hackathon); }}
              title="Edit Hackathon"
            >
              <Edit size={14} className="brand-purple" />
            </button>
          )}

          {onDelete && (
            <button 
              className="btn btn-danger btn-sm action-btn" 
              onClick={(e) => { e.stopPropagation(); onDelete(hackathon._id, hackathon.title); }}
              title="Delete Hackathon"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
