import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AdminAuthContext } from '../context/AdminAuthContext';
import AdminNavbar from './AdminNavbar';

export default function AdminLayout() {
  const { isAdminLoggedIn } = useContext(AdminAuthContext);

  if (!isAdminLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AdminNavbar />
      <main className="main-content" style={{ flex: 1, padding: '2rem 0' }}>
        <Outlet />
      </main>
      <footer style={{ 
        borderTop: '1px solid var(--border-color)', 
        padding: '1.5rem 0', 
        textAlign: 'center', 
        color: 'var(--text-muted)', 
        fontSize: '0.875rem' 
      }}>
        <div className="container">
          HackHive Admin Control Center &copy; {new Date().getFullYear()} — Secure Management Panel
        </div>
      </footer>
    </div>
  );
}
