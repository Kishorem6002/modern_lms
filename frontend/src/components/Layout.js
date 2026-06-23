import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/students': 'Student Management',
  '/activities': 'Activity Monitoring',
  '/challenges': 'Challenges',
  '/attendance': 'Attendance Management',
  '/feedback': 'Feedback Management',
  '/leave-requests': 'Leave Requests',
  '/contests': 'Contest Management',
  '/library': 'Library Management',
  '/leaderboard': 'Leaderboard',
  '/analytics': 'Analytics',
  '/content': 'Content Management',
  '/notifications': 'Notifications',
  '/reports': 'Reports',
  '/people': 'Students & Faculty',
};

const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { admin } = useAuth();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Modern LMS';

  return (
    <div className="layout">
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${mobileOpen ? ' open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
      />

      <main
        className="main-content"
        style={{ marginLeft: collapsed ? 64 : 'var(--sidebar-width)', transition: 'margin-left 0.25s ease' }}
      >
        {/* Top bar */}
        <header className="topbar">
          <div className="topbar-left">
            {/* Mobile hamburger */}
            <button
              className="topbar-btn"
              style={{ display: 'none' }}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <button className="topbar-btn" title="Notifications">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            </button>
            <div className="topbar-avatar" title={admin?.name}>{admin?.name?.[0] || 'A'}</div>
          </div>
        </header>

        <div className="page-body">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
