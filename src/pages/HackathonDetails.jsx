import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  Trophy,
  Calendar,
  Users,
  Award,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Tag,
  Building,
  Mail,
  User,
  Plus,
  Trash2,
  X,
  FileText,
  AlertCircle,
  LogIn
} from 'lucide-react';

export default function HackathonDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Registration state
  const [isRegistered, setIsRegistered] = useState(false);
  const [registrationData, setRegistrationData] = useState(null);
  const [registrationStatus, setRegistrationStatus] = useState(null);

  // Registration modal & form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [teamForm, setTeamForm] = useState({
    teamName: '',
    college: '',
    teamLeaderName: '',
    teamLeaderEmail: '',
    teamSize: 2,
    teammates: [{ name: '', email: '' }],
    projectDescription: ''
  });

  useEffect(() => {
    fetchHackathonDetails();
  }, [id]);

  useEffect(() => {
    if (user && id) {
      checkExistingRegistration();
      setTeamForm((prev) => ({
        ...prev,
        teamLeaderName: user.name || '',
        teamLeaderEmail: user.email || ''
      }));
    }
  }, [user, id]);

  const fetchHackathonDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/hackathons/${id}`);
      if (res.data.success) {
        setHackathon(res.data.data);
      } else {
        setError('Hackathon not found');
      }
    } catch (err) {
      setError('Failed to fetch hackathon details');
    } finally {
      setLoading(false);
    }
  };

  const checkExistingRegistration = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`/api/hackathons/${id}/my-registration`, {
        params: {
          userId: user._id || user.id,
          email: user.email
        }
      });

      if (res.data.success && res.data.registered && res.data.registration) {
        setIsRegistered(true);
        setRegistrationData(res.data.registration);
        setRegistrationStatus(res.data.registration.status);
      }
    } catch (err) {
      console.warn('Could not check existing registration:', err?.message || err);
    }
  };

  const handleOpenRegisterModal = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setFormError(null);
    setTeamForm({
      teamName: '',
      college: '',
      teamLeaderName: user.name || '',
      teamLeaderEmail: user.email || '',
      teamSize: 2,
      teammates: [{ name: '', email: '' }],
      projectDescription: ''
    });
    setIsModalOpen(true);
  };

  const handleTeamSizeChange = (newSize) => {
    const size = parseInt(newSize, 10);
    const neededTeammates = Math.max(0, size - 1);
    const updatedTeammates = [...teamForm.teammates];

    while (updatedTeammates.length < neededTeammates) {
      updatedTeammates.push({ name: '', email: '' });
    }
    while (updatedTeammates.length > neededTeammates) {
      updatedTeammates.pop();
    }

    setTeamForm({
      ...teamForm,
      teamSize: size,
      teammates: updatedTeammates
    });
  };

  const handleTeammateChange = (index, field, value) => {
    const updated = [...teamForm.teammates];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setTeamForm({ ...teamForm, teammates: updated });
  };

  const handleSubmitRegistration = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!teamForm.teamName.trim()) {
      setFormError('Please enter a team name.');
      return;
    }
    if (!teamForm.college.trim()) {
      setFormError('Please enter your college or university name.');
      return;
    }
    if (!teamForm.teamLeaderName.trim() || !teamForm.teamLeaderEmail.trim()) {
      setFormError('Team leader name and email are required.');
      return;
    }

    // Validate teammates if any
    for (let i = 0; i < teamForm.teammates.length; i++) {
      const tm = teamForm.teammates[i];
      if (!tm.name.trim()) {
        setFormError(`Please enter a name for Teammate #${i + 2}.`);
        return;
      }
      if (!tm.email.trim() || !tm.email.includes('@')) {
        setFormError(`Please enter a valid email address for Teammate #${i + 2}.`);
        return;
      }
    }

    try {
      setSubmitting(true);
      const payload = {
        userId: user?._id || user?.id,
        teamName: teamForm.teamName,
        teamLeaderName: teamForm.teamLeaderName,
        teamLeaderEmail: teamForm.teamLeaderEmail,
        college: teamForm.college,
        teamSize: teamForm.teamSize,
        teammates: teamForm.teammates,
        projectDescription: teamForm.projectDescription
      };

      const res = await axios.post(`/api/hackathons/${id}/register`, payload);

      if (res.data.success) {
        setIsRegistered(true);
        setRegistrationData(res.data.data);
        setRegistrationStatus(res.data.data.status || 'Pending');
        setIsModalOpen(false);
      } else {
        setFormError(res.data.message || 'Registration could not be completed.');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container main-content" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        <p>Loading Hackathon Details...</p>
      </div>
    );
  }

  if (error || !hackathon) {
    return (
      <div className="container main-content" style={{ textAlign: 'center', padding: '4rem' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Hackathon Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem 0' }}>{error || 'Invalid ID'}</p>
        <Link to="/hackathons" className="btn btn-primary btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Hackathons</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="container main-content" style={{ maxWidth: '1120px' }}>
      {/* Back button */}
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/hackathons" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={15} />
          <span>Back to All Hackathons</span>
        </Link>
      </div>

      {/* Balanced Banner Header (280-320px height) */}
      <div className="details-banner-container">
        <img
          src={hackathon.banner || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800'}
          alt={hackathon.title}
          className="details-banner-img"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800';
          }}
        />
        <div className="details-banner-overlay">
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span className="difficulty-badge" style={{ position: 'relative', top: 0, right: 0 }}>
              {hackathon.difficulty || 'All Levels'}
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.25rem', lineHeight: 1.25 }}>
            {hackathon.title}
          </h1>
          <p style={{ color: 'var(--accent-cyan)', fontWeight: 600, fontSize: '0.9rem', margin: 0 }}>
            Hosted by {hackathon.organizer || 'HackHive Host'}
          </p>
        </div>
      </div>

      {/* Registration Status Toast Banner for Student */}
      {isRegistered && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            borderRadius: '8px',
            background:
              registrationStatus === 'Approved'
                ? 'rgba(16, 185, 129, 0.12)'
                : registrationStatus === 'Rejected'
                ? 'rgba(239, 68, 68, 0.12)'
                : 'rgba(245, 158, 11, 0.12)',
            border: `1px solid ${
              registrationStatus === 'Approved'
                ? 'rgba(16, 185, 129, 0.35)'
                : registrationStatus === 'Rejected'
                ? 'rgba(239, 68, 68, 0.35)'
                : 'rgba(245, 158, 11, 0.35)'
            }`
          }}
        >
          {registrationStatus === 'Approved' ? (
            <CheckCircle2 size={24} style={{ color: '#34d399', flexShrink: 0 }} />
          ) : registrationStatus === 'Rejected' ? (
            <XCircle size={24} style={{ color: '#f87171', flexShrink: 0 }} />
          ) : (
            <Clock size={24} style={{ color: '#fbbf24', flexShrink: 0 }} />
          )}
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.98rem',
                color:
                  registrationStatus === 'Approved'
                    ? '#34d399'
                    : registrationStatus === 'Rejected'
                    ? '#f87171'
                    : '#fbbf24',
                marginBottom: '0.15rem'
              }}
            >
              {registrationStatus === 'Approved'
                ? 'Registration Approved!'
                : registrationStatus === 'Rejected'
                ? 'Registration Rejected'
                : 'Registration Pending Review'}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              {registrationStatus === 'Approved'
                ? 'Your team registration is approved! Check your registered email for project submission guidelines and schedule.'
                : registrationStatus === 'Rejected'
                ? 'Your registration could not be accepted for this event. Please reach out to event coordinators if you have questions.'
                : 'Your team registration has been submitted and is currently waiting for administrator verification.'}
            </div>
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div className="details-grid">
        {/* Main Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* About Section */}
          <div className="details-panel">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              About This Hackathon
            </h2>
            <p style={{ color: 'var(--text-main)', fontSize: '0.96875rem', lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: '1.75rem' }}>
              {hackathon.description}
            </p>

            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Tag size={16} className="brand-cyan" /> Tech Categories & Focus Areas
            </h3>
            <div className="skills-tags">
              {hackathon.tags && hackathon.tags.length > 0 ? (
                hackathon.tags.map((tag, idx) => (
                  <span key={idx} className="tag-pill">{tag}</span>
                ))
              ) : (
                <span className="tag-pill">Web Development</span>
              )}
            </div>
          </div>

          {/* Registered Team Details Card (Shown when registered) */}
          {isRegistered && registrationData && (
            <div
              className="details-panel"
              style={{
                borderColor:
                  registrationStatus === 'Approved'
                    ? 'rgba(16, 185, 129, 0.3)'
                    : registrationStatus === 'Rejected'
                    ? 'rgba(239, 68, 68, 0.3)'
                    : 'rgba(245, 158, 11, 0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.65rem', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={18} className="brand-purple" /> Your Team Registration
                </h3>
                <span
                  style={{
                    padding: '0.2rem 0.65rem',
                    borderRadius: '9999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    background:
                      registrationStatus === 'Approved'
                        ? 'rgba(16, 185, 129, 0.15)'
                        : registrationStatus === 'Rejected'
                        ? 'rgba(239, 68, 68, 0.15)'
                        : 'rgba(245, 158, 11, 0.15)',
                    color:
                      registrationStatus === 'Approved'
                        ? '#34d399'
                        : registrationStatus === 'Rejected'
                        ? '#f87171'
                        : '#fbbf24',
                    border: `1px solid ${
                      registrationStatus === 'Approved'
                        ? 'rgba(16, 185, 129, 0.35)'
                        : registrationStatus === 'Rejected'
                        ? 'rgba(239, 68, 68, 0.35)'
                        : 'rgba(245, 158, 11, 0.35)'
                    }`
                  }}
                >
                  Status: {registrationStatus}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Team Name</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-light)' }}>{registrationData.teamName}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>College / University</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Building size={14} style={{ color: 'var(--accent-cyan)' }} /> {registrationData.college}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Team Size</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {registrationData.teamSize || 1} Member(s)
                  </div>
                </div>
              </div>

              {/* Leader info */}
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '0.75rem 1rem',
                  marginBottom: '1rem'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-purple)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  Team Leader
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-light)' }}>{registrationData.teamLeaderName}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Mail size={13} /> {registrationData.teamLeaderEmail}
                  </span>
                </div>
              </div>

              {/* Teammates roster */}
              {registrationData.teammates && registrationData.teammates.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    Registered Teammates ({registrationData.teammates.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {registrationData.teammates.map((tm, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.45rem 0.75rem',
                          background: 'rgba(255, 255, 255, 0.02)',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.85rem'
                        }}
                      >
                        <span style={{ fontWeight: 600, color: 'var(--text-light)' }}>{tm.name}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{tm.email}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Project description if present */}
              {registrationData.projectDescription && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                    Project Concept / Idea
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', margin: 0, lineHeight: 1.6 }}>
                    {registrationData.projectDescription}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Summary Panel */}
        <div className="details-panel" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.15rem' }}>Event Overview</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Trophy size={20} className="brand-cyan" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>Prize Pool</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{hackathon.prize}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Calendar size={20} className="brand-purple" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>Event Date</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-main)' }}>{hackathon.date}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Users size={20} style={{ color: '#10b981', marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>Team Size</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-main)' }}>{hackathon.teamSize}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Award size={20} style={{ color: '#f59e0b', marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>Difficulty Level</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-main)' }}>{hackathon.difficulty}</div>
              </div>
            </div>
          </div>

          {/* Action / Register Button */}
          {isRegistered ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                className="btn btn-secondary btn-block"
                disabled
                style={{
                  backgroundColor:
                    registrationStatus === 'Approved'
                      ? 'rgba(16, 185, 129, 0.15)'
                      : registrationStatus === 'Rejected'
                      ? 'rgba(239, 68, 68, 0.15)'
                      : 'rgba(245, 158, 11, 0.15)',
                  color:
                    registrationStatus === 'Approved'
                      ? '#34d399'
                      : registrationStatus === 'Rejected'
                      ? '#f87171'
                      : '#fbbf24',
                  borderColor:
                    registrationStatus === 'Approved'
                      ? 'rgba(16, 185, 129, 0.4)'
                      : registrationStatus === 'Rejected'
                      ? 'rgba(239, 68, 68, 0.4)'
                      : 'rgba(245, 158, 11, 0.4)',
                  cursor: 'default'
                }}
              >
                {registrationStatus === 'Approved' ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Registered & Approved</span>
                  </>
                ) : registrationStatus === 'Rejected' ? (
                  <>
                    <XCircle size={16} />
                    <span>Registration Rejected</span>
                  </>
                ) : (
                  <>
                    <Clock size={16} />
                    <span>Status: Pending Review</span>
                  </>
                )}
              </button>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center', margin: 0 }}>
                You have already registered for this hackathon.
              </p>
            </div>
          ) : (
            <div>
              <button
                className="btn btn-primary btn-block"
                onClick={handleOpenRegisterModal}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
              >
                <ShieldCheck size={16} />
                <span>Register Team Now</span>
              </button>
              {!user && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center', marginTop: '0.5rem', marginBottom: 0 }}>
                  <Link to="/login" style={{ color: 'var(--accent-cyan)', textDecoration: 'underline' }}>Log in</Link> to register your team.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Team Registration Modal */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(10, 14, 23, 0.84)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
          onClick={() => !submitting && setIsModalOpen(false)}
        >
          <div
            className="card"
            style={{
              maxWidth: '620px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '1.75rem',
              backgroundColor: '#131726',
              borderColor: 'rgba(139, 92, 246, 0.4)',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.7)'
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
                <span
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: 'var(--accent-cyan)',
                    fontWeight: 700,
                    letterSpacing: '0.05em'
                  }}
                >
                  Hackathon Registration
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-light)', margin: '0.2rem 0 0 0' }}>
                  Register for {hackathon.title}
                </h2>
              </div>
              <button
                onClick={() => !submitting && setIsModalOpen(false)}
                disabled={submitting}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  borderRadius: '6px',
                  padding: '0.4rem',
                  cursor: submitting ? 'not-allowed' : 'pointer'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Error Banner */}
            {formError && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#f87171',
                  padding: '0.75rem 1rem',
                  borderRadius: '6px',
                  marginBottom: '1.25rem',
                  fontSize: '0.85rem'
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitRegistration}>
              {/* Team Name */}
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.85rem' }}>
                  Team Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CodeWarriors, CyberKnights"
                  className="form-control"
                  value={teamForm.teamName}
                  onChange={(e) => setTeamForm({ ...teamForm, teamName: e.target.value })}
                />
              </div>

              {/* College / University */}
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.85rem' }}>
                  College / University <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MIT, Stanford University, IIT Delhi"
                  className="form-control"
                  value={teamForm.college}
                  onChange={(e) => setTeamForm({ ...teamForm, college: e.target.value })}
                />
              </div>

              {/* Leader Details (Pre-filled) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                  background: 'rgba(139, 92, 246, 0.06)',
                  padding: '0.85rem',
                  borderRadius: '6px',
                  border: '1px solid rgba(139, 92, 246, 0.2)'
                }}
              >
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem', color: 'var(--primary-purple)' }}>
                    Team Leader Name
                  </label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={teamForm.teamLeaderName}
                    onChange={(e) => setTeamForm({ ...teamForm, teamLeaderName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem', color: 'var(--primary-purple)' }}>
                    Team Leader Email
                  </label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    value={teamForm.teamLeaderEmail}
                    onChange={(e) => setTeamForm({ ...teamForm, teamLeaderEmail: e.target.value })}
                  />
                </div>
              </div>

              {/* Team Size Selector */}
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.85rem' }}>
                  Total Team Members (including Leader)
                </label>
                <select
                  className="form-control"
                  value={teamForm.teamSize}
                  onChange={(e) => handleTeamSizeChange(e.target.value)}
                >
                  <option value={1}>1 Member (Solo Participation)</option>
                  <option value={2}>2 Members</option>
                  <option value={3}>3 Members</option>
                  <option value={4}>4 Members</option>
                </select>
              </div>

              {/* Dynamic Teammates inputs */}
              {teamForm.teammates.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <label className="form-label" style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                    Teammate Information
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {teamForm.teammates.map((tm, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.65rem',
                          background: 'rgba(255, 255, 255, 0.02)',
                          padding: '0.75rem',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)'
                        }}
                      >
                        <div>
                          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.2rem' }}>
                            Teammate #{index + 2} Name <span style={{ color: '#ef4444' }}>*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Teammate Full Name"
                            className="form-control"
                            value={tm.name}
                            onChange={(e) => handleTeammateChange(index, 'name', e.target.value)}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.2rem' }}>
                            Teammate #{index + 2} Email <span style={{ color: '#ef4444' }}>*</span>
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="teammate@college.edu"
                            className="form-control"
                            value={tm.email}
                            onChange={(e) => handleTeammateChange(index, 'email', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Project Concept / Idea (Optional) */}
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontSize: '0.85rem' }}>
                  Project Description or Proposed Idea <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Briefly describe what problem your team plans to solve..."
                  value={teamForm.projectDescription}
                  onChange={(e) => setTeamForm({ ...teamForm, projectDescription: e.target.value })}
                />
              </div>

              {/* Modal Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <ShieldCheck size={15} />
                  <span>{submitting ? 'Submitting Registration...' : 'Submit Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
