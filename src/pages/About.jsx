import React from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Users,
  Code,
  Bell,
  Layout,
  ArrowRight,
  Terminal,
  Globe,
  Mail,
  Target,
  Eye
} from 'lucide-react';

export default function About() {
  const features = [
    {
      icon: <Trophy size={20} className="brand-purple" />,
      title: "Discover Hackathons",
      description: "Find upcoming, active, and past hackathons suited to your skill level and tech stack with real-time updates."
    },
    {
      icon: <Users size={20} className="brand-cyan" />,
      title: "Team Collaboration",
      description: "Connect with developers, UI/UX designers, and problem solvers to build groundbreaking projects together."
    },
    {
      icon: <Globe size={20} className="brand-purple" />,
      title: "Developer Community",
      description: "Engage in an inclusive, student-focused community that fosters peer learning, networking, and mentorship."
    },
    {
      icon: <Bell size={20} className="brand-purple" />,
      title: "Real-time Notices",
      description: "Stay informed on deadlines, venue updates, and submission timelines with platform broadcasts."
    },
    {
      icon: <Code size={20} className="brand-cyan" />,
      title: "Project Showcases",
      description: "Build, launch, and showcase hackathon projects to peers, mentors, and the wider campus community."
    }
  ];

  const teamMembers = [
    {
      name: "Zeyad Shaikh",
      role: "Full Stack Developer & Project Lead",
      email: "zeyad11277@hackhive.edu",
      bio: "Passionate Full Stack Developer focused on building modern web applications, developer communities, and AI solutions.",
      avatar: "https://variety.com/wp-content/uploads/2015/02/spidey.jpg",
      skills: ["React", "Node.js", "Express", "MongoDB", "AI / LLMs"]
    },
    {
      name: "Himanshu",
      role: "Frontend Developer",
      email: "himanshu@hackhive.edu",
      bio: "Specializes in responsive user interfaces, React development, UI/UX design, and clean user flows.",
      avatar: "https://images4.alphacoders.com/910/thumb-1920-910298.jpg",
      skills: ["React.js", "CSS", "UI/UX", "JavaScript", "Vite"]
    },
    {
      name: "Shivam",
      role: "Backend Developer",
      email: "shivam@hackhive.edu",
      bio: "Focused on backend architecture, REST APIs, MongoDB integration, authentication, and server performance.",
      avatar: "https://mrwallpaper.com/images/high/indian-soldiers-in-action-8uyrlokd416s8l6g.jpg",
      skills: ["Node.js", "Express", "MongoDB", "REST APIs", "Auth"]
    }
  ];

  const stats = [
    { value: "10+", label: "Hackathons", highlight: "Active & Upcoming" },
    { value: "10+", label: "Developers", highlight: "Registered Members" },
    { value: "50+", label: "Project Teams", highlight: "Collaborations Formed" },
    { value: "100%", label: "Student Focused", highlight: "Community Driven" }
  ];

  return (
    <div className="container main-content" style={{ paddingBottom: '3rem' }}>
      {/* Header */}
      <div 
        style={{ 
          marginBottom: '2rem', 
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
            About HackHive
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
            The student-led platform for hackathon discovery, project building, and collaboration.
          </p>
        </div>
        <Link to="/hackathons" className="btn btn-primary btn-sm">
          <Trophy size={14} />
          <span>Explore Hackathons</span>
        </Link>
      </div>

      {/* Story & Platform Overview */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.65rem' }}>
          <Terminal size={18} className="brand-purple" /> Our Purpose
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '0.75rem' }}>
          HackHive was created to solve a real challenge faced by CS students: finding hackathons, forming multidisciplinary teams, and building impactful projects in one clean, unified environment.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>
          Through HackHive, students can discover competitive events, connect with team members, register seamlessly, and stay updated with live announcements.
        </p>
      </div>

      {/* Mission & Vision Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1.35rem', borderLeft: '3px solid var(--primary-purple)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem' }}>
            <Target size={16} className="brand-purple" /> Our Mission
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', lineHeight: 1.5, margin: 0 }}>
            Democratize access to hackathons and developer opportunities by offering intuitive tools for teamwork, skill verification, and project showcases.
          </p>
        </div>

        <div className="card" style={{ padding: '1.35rem', borderLeft: '3px solid var(--accent-cyan)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem' }}>
            <Eye size={16} className="brand-cyan" /> Our Vision
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', lineHeight: 1.5, margin: 0 }}>
            Cultivate an ambitious campus developer network where any student with an idea can easily assemble a team and ship production-ready software.
          </p>
        </div>
      </div>

      {/* Key Features Grid */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
          Platform Pillars
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
          {features.map((feat, idx) => (
            <div key={idx} className="card" style={{ padding: '1.15rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                {feat.icon}
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>{feat.title}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', margin: 0, lineHeight: 1.45 }}>
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Team Section */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
          Development Team
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {teamMembers.map((member, idx) => (
            <div key={idx} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                <img
                  src={member.avatar}
                  alt={member.name}
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                />
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                    {member.name}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                    {member.role}
                  </span>
                </div>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', lineHeight: 1.45, marginBottom: '0.75rem' }}>
                {member.bio}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {member.skills.map((sk, sIdx) => (
                  <span key={sIdx} className="tag-pill" style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div 
        className="card" 
        style={{ 
          padding: '1.25rem', 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', 
          gap: '1rem',
          textAlign: 'center'
        }}
      >
        {stats.map((st, idx) => (
          <div key={idx}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-cyan)', lineHeight: 1.1 }}>
              {st.value}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginTop: '0.2rem' }}>
              {st.label}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)' }}>
              {st.highlight}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}