import React from 'react';
import ParentSidebar from './ParentSidebar';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/parent/dashboard':     'Dashboard',
  '/parent/attendance':    'Attendance Record',
  '/parent/leaves':        'Leave Applications',
  '/parent/notifications': 'Notifications',
  '/parent/results':       'Academic Results',
  '/parent/exams':         'Exam Schedule',
  '/parent/meetings':      'Faculty Consultations',
};

const ParentLayout = ({ children }) => {
  const { parent, admin } = useAuth();
  const viewer = parent || admin;
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Parent Portal';

  return (
    <div className="layout">
      <ParentSidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <div className="topbar-avatar" title={viewer?.name}>{viewer?.name?.[0] || 'P'}</div>
          </div>
        </header>
        <div className="page-body">{children}</div>
      </main>
    </div>
  );
};

export default ParentLayout;
