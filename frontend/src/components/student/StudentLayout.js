import React from 'react';
import StudentSidebar from './StudentSidebar';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/student/dashboard':     'Dashboard',
  '/student/activities':    'My Activities',
  '/student/challenges':    'Challenges',
  '/student/contest':       'Contests',
  '/student/leaderboard':   'Leaderboard',
  '/student/content':       'Course Content',
  '/student/library':       'Library',
  '/student/leave':         'Leave Request',
  '/student/feedback':      'Feedback',
  '/student/notifications': 'Notifications',
  '/student/profile':       'My Profile',
  '/student/attendance':    'My Attendance',
  '/student/results':       'My Results',
  '/student/fees':          'Fee Details',
  '/student/assignments':   'Assignments',
};

const StudentLayout = ({ children }) => {
  const { student, admin } = useAuth();
  const viewer = student || admin;
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Student Portal';

  return (
    <div className="layout">
      <StudentSidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <button className="topbar-btn" title="Notifications">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            </button>
            <div className="topbar-avatar" title={viewer?.name}>{viewer?.name?.[0] || 'S'}</div>
          </div>
        </header>
        <div className="page-body">{children}</div>
      </main>
    </div>
  );
};

export default StudentLayout;
