import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AdminAuthContext } from '../context/AdminAuthContext';
import {
  ShieldAlert,
  LayoutDashboard,
  Users,
  Trophy,
  ClipboardList,
  Megaphone,
  LogOut
} from 'lucide-react';

export default function AdminNavbar() {
  const { admin, adminLogout } = useContext(AdminAuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    adminLogout();
    navigate('/login');
  };

  return (
    <nav
      className="navbar"
      style={{
        borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
        backgroundColor: 'rgba(15, 18, 28, 0.96)'
      }}
    >
      <div className="container navbar-inner">

        <Link
          to="/admin/dashboard"
          className="brand-title"
          style={{ gap: '0.6rem' }}
        >
          <ShieldAlert size={26} style={{ color: '#ef4444' }} />

          <span>
            Hack<span className="brand-cyan">Hive</span>
          </span>

          <span
            style={{
              fontSize: '0.725rem',
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#fca5a5',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              padding: '0.2rem 0.5rem',
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              fontWeight: 800
            }}
          >
            ADMIN PANEL
          </span>
        </Link>

        {admin && (
          <ul className="nav-links">
            <li>
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <LayoutDashboard
                  size={16}
                  style={{
                    marginRight: '0.35rem',
                    verticalAlign: 'middle'
                  }}
                />
                Dashboard
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/users"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Users
                  size={16}
                  style={{
                    marginRight: '0.35rem',
                    verticalAlign: 'middle'
                  }}
                />
                Users
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/hackathons"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Trophy
                  size={16}
                  style={{
                    marginRight: '0.35rem',
                    verticalAlign: 'middle'
                  }}
                />
                Hackathons
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/registrations"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <ClipboardList
                  size={16}
                  style={{
                    marginRight: '0.35rem',
                    verticalAlign: 'middle'
                  }}
                />
                Registrations
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/announcements"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Megaphone
                  size={16}
                  style={{
                    marginRight: '0.35rem',
                    verticalAlign: 'middle'
                  }}
                />
                Announcements
              </NavLink>
            </li>
          </ul>
        )}

        <div className="nav-auth">
          {admin && (
            <button
              onClick={handleLogout}
              className="btn btn-danger btn-sm"
              title="Admin Logout"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          )}
        </div>

      </div>
    </nav>
  );
}