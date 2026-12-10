import React, { useState, useEffect } from 'react';
import axios from 'axios';
import HackathonCard from '../components/HackathonCard';
import { Search, Filter, Trophy, AlertCircle } from 'lucide-react';

export default function Hackathons() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  
  // Feedback alert
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchHackathons();
  }, [difficultyFilter]);

  const fetchHackathons = async (query = '') => {
    try {
      setLoading(true);
      let url = `/api/hackathons?difficulty=${difficultyFilter}`;
      if (query) {
        url += `&search=${encodeURIComponent(query)}`;
      }
      const res = await axios.get(url);
      if (res.data.success) {
        setHackathons(res.data.data);
      }
    } catch (err) {
      showAlert('Failed to load hackathons', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHackathons(searchTerm);
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => {
      setAlert({ show: false, message: '', type: 'success' });
    }, 4000);
  };

  return (
    <div className="container main-content">
      {/* Header */}
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">Explore Hackathons</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Browse, search, filter, and register for upcoming developer hackathons.
          </p>
        </div>
      </div>

      {alert.show && (
        <div className={alert.type === 'danger' ? 'alert-danger' : 'alert-success'}>
          {alert.message}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search hackathons by title, description, tags..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select 
            className="form-control" 
            value={difficultyFilter} 
            onChange={(e) => setDifficultyFilter(e.target.value)}
            style={{ minWidth: '150px' }}
          >
            <option value="All">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="All Levels">All Levels</option>
          </select>

          <button type="submit" className="btn btn-accent">
            <Search size={16} />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* Hackathons Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          Fetching hackathons...
        </div>
      ) : hackathons.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Trophy size={48} className="brand-purple" style={{ marginBottom: '1rem' }} />
          <h3>No Hackathons Found</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem 0' }}>
            Try adjusting your search criteria or difficulty filter.
          </p>
          <button className="btn btn-secondary" onClick={() => { setSearchTerm(''); setDifficultyFilter('All'); fetchHackathons(); }}>
            <span>Reset Search</span>
          </button>
        </div>
      ) : (
        <div className="hackathon-grid">
          {hackathons.map((hackathon) => (
            <HackathonCard 
              key={hackathon._id} 
              hackathon={hackathon} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
