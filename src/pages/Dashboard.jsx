import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import HackathonCard from '../components/HackathonCard';
import { Trophy, Calendar, User as UserIcon, ArrowRight, Megaphone, AlertCircle, Compass } from 'lucide-react';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [hackathons, setHackathons] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [hackRes, annRes] = await Promise.all([
        axios.get('/api/hackathons'),
        axios.get('/api/announcements')
      ]);
      if (hackRes.data.success) {
        setHackathons(hackRes.data.data);
      }
      if (annRes.data.success) {
        setAnnouncements(annRes.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch dashboard data:', err?.message || err);
    } finally {
      setLoading(false);
    }
  };

  const totalCount = hackathons.length;
  const upcomingCount = hackathons.filter(h =>
    h.date && (
      h.date.includes('2026') ||
      h.date.includes('Sep') ||
      h.date.includes('Oct') ||
      h.date.includes('Nov') ||
      h.date.includes('Dec')
    )
  ).length;

  return (
    <div className="container main-content" style={{ maxWidth: '1120px' }}>
      {/* Welcome Banner */}
      <div 
        className="card" 
        style={{ 
          padding: '1.5rem 1.75rem', 
          marginBottom: '1.75rem', 
          backgroundColor: 'var(--bg-card)',
          borderLeft: '4px solid var(--primary-purple)'
        }}
      >
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
              Welcome back, {user ? user.name : 'Developer'} 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', margin: 0, maxWidth: '680px', lineHeight: 1.55 }}>
              Discover upcoming student hackathons, collaborate with campus teams, and track platform announcements.
            </p>
          </div>
          <Link to="/hackathons" className="btn btn-primary" style={{ padding: '0.65rem 1.35rem' }}>
            <Trophy size={16} />
            <span>Explore Hackathons</span>
          </Link>
        </div>
      </div>

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <div 
          className="card" 
          style={{ 
            padding: '1.35rem 1.5rem', 
            marginBottom: '2rem',
            borderLeft: '4px solid rgba(239, 68, 68, 0.6)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <Megaphone size={17} style={{ color: '#ef4444' }} /> Announcements & Notices
            </h2>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
              Campus Updates
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {announcements.map((ann) => (
              <div 
                key={ann._id} 
                style={{ 
                  background: 'rgba(0, 0, 0, 0.25)', 
                  padding: '0.85rem 1.05rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--border-subtle)' 
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                  {ann.isImportant && (
                    <span style={{ 
                      fontSize: '0.68rem', 
                      fontWeight: 700, 
                      color: '#f87171', 
                      background: 'rgba(239, 68, 68, 0.15)', 
                      padding: '0.12rem 0.45rem', 
                      borderRadius: '3px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      <AlertCircle size={11} /> URGENT
                    </span>
                  )}
                  <span className="badge badge-purple">
                    {ann.category || 'Notice'}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    • {ann.date || 'Recent'}
                  </span>
                </div>
                <h3 style={{ fontSize: '0.96875rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                  {ann.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0, lineHeight: 1.5 }}>
                  {ann.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hackathon Statistics Grid - Clean 2-Card Layout */}
      <div 
        className="stats-grid" 
        style={{ 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem'
        }}
      >
        <div className="stat-card" style={{ padding: '1.35rem 1.5rem' }}>
          <div className="stat-icon">
            <Trophy size={24} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : totalCount}</div>
            <div className="stat-title">Total Hackathons</div>
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1.35rem 1.5rem' }}>
          <div className="stat-icon cyan">
            <Calendar size={24} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : upcomingCount}</div>
            <div className="stat-title">Upcoming Hackathons</div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards - Balanced 2-Column Layout */}
      <div style={{ marginBottom: '0.85rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
          Quick Navigation
        </h2>
      </div>

      <div 
        className="quick-nav-grid" 
        style={{ 
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem'
        }}
      >
        <Link to="/hackathons" className="quick-card" style={{ padding: '1.35rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div 
                style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: 'var(--radius-md)', 
                  background: 'rgba(147, 51, 234, 0.12)', 
                  border: '1px solid rgba(147, 51, 234, 0.25)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'var(--primary-purple)'
                }}
              >
                <Trophy size={18} />
              </div>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>Browse Hackathons</span>
            </div>
            <ArrowRight size={16} style={{ color: 'var(--primary-purple)' }} />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5, marginLeft: '0.15rem' }}>
            Explore listings, rules, prizes, and register your team for upcoming student competitions.
          </span>
        </Link>

        <Link to="/profile" className="quick-card" style={{ padding: '1.35rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div 
                style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: 'var(--radius-md)', 
                  background: 'rgba(34, 211, 238, 0.12)', 
                  border: '1px solid rgba(34, 211, 238, 0.25)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'var(--accent-cyan)'
                }}
              >
                <UserIcon size={18} />
              </div>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>Developer Profile</span>
            </div>
            <ArrowRight size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5, marginLeft: '0.15rem' }}>
            View and manage your technical skills, bio, portfolio projects, and personal identity.
          </span>
        </Link>
      </div>

      {/* Featured Hackathons Section */}
      <div className="flex-between" style={{ marginBottom: '1.15rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
          Featured Hackathons
        </h2>
        <Link 
          to="/hackathons" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.35rem', 
            fontWeight: 600, 
            fontSize: '0.88rem',
            color: 'var(--accent-cyan)'
          }}
        >
          View All ({totalCount}) <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Loading hackathons...
        </div>
      ) : hackathons.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          No hackathons available at the moment.
        </div>
      ) : (
        <div className="hackathon-grid">
          {hackathons.slice(0, 3).map((hackathon) => (
            <HackathonCard key={hackathon._id} hackathon={hackathon} />
          ))}
        </div>
      )}
    </div>
  );
}
