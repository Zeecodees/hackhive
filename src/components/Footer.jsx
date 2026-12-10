import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <div
        className="container flex-between"
        style={{
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
        <div>
          <p
            style={{
              fontWeight: 800,
              color: '#f8fafc',
              marginBottom: '0.35rem',
              fontSize: '1rem',
            }}
          >
            HackHive{' '}
            <span style={{ color: 'var(--text-dim)' }}>|</span>{' '}
            <span style={{ color: 'var(--accent-cyan)' }}>
              Discover. Build. Win.
            </span>
          </p>

          <p
            style={{
              fontSize: '0.825rem',
              color: 'var(--text-muted)',
              margin: 0,
            }}
          >
            A community platform for students and developers to discover
            hackathons, build teams, and showcase their skills.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '0.6rem',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <span className="footer-status-pill">
            <span
              className="status-dot"
              style={{ backgroundColor: '#06b6d4' }}
            ></span>
            HACKATHON COMMUNITY
          </span>

          <span className="footer-status-pill">
            <span
              className="status-dot"
              style={{ backgroundColor: '#10b981' }}
            ></span>
            BUILT FOR STUDENTS
          </span>

          <span className="footer-status-pill">
            <span
              className="status-dot"
              style={{ backgroundColor: '#9333ea' }}
            ></span>
            DISCOVER • BUILD • WIN
          </span>
        </div>
      </div>
    </footer>
  );
}