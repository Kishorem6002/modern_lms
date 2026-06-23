import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { path: '/faculty/dashboard', label: 'Dashboard', icon: GridIcon },
  { path: '/faculty/students', label: 'My Students', icon: UsersIcon },
  { path: '/faculty/attendance', label: 'Mark Attendance', icon: CalendarIcon },
  { path: '/faculty/courses', label: 'My Courses', icon: BookIcon },
  { path: '/faculty/exams', label: 'Exams & Grades', icon: ClipboardIcon },
  { path: '/faculty/assignments', label: 'Assignments', icon: FileTextIcon },
  { path: '/faculty/challenges', label: 'Coding Challenges', icon: CodeIcon },
  { path: '/faculty/documents', label: 'Student Documents', icon: FolderIcon },
  { path: '/faculty/engagement', label: 'Engagement Hub', icon: TrophyIcon },
];

const FacultySidebar = () => {
  const { faculty, admin, facultyLogout, adminLogout } = useAuth();
  const viewer = faculty || admin;
  const navigate = useNavigate();
  const handleLogout = () => {
    if (faculty) { facultyLogout(); } else { adminLogout(); }
    navigate('/login');
  };

  return (
    <aside className="erp-sidebar">
      <div className="erp-sidebar-logo">
        <div className="erp-logo-mark">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="8" height="8" rx="1.5" fill="#fff" opacity="0.9"/>
            <rect x="13" y="3" width="8" height="8" rx="1.5" fill="#fff" opacity="0.6"/>
            <rect x="3" y="13" width="8" height="8" rx="1.5" fill="#fff" opacity="0.6"/>
            <rect x="13" y="13" width="8" height="8" rx="1.5" fill="#fff" opacity="0.3"/>
          </svg>
        </div>
        <span className="erp-logo-text">Modern LMS</span>
      </div>

      <div className="erp-sidebar-user">
        <div className="erp-user-avatar">{viewer?.name?.[0] || 'F'}</div>
        <div className="erp-user-info">
          <p className="erp-user-name">{viewer?.name || 'Faculty'}</p>
          <p className="erp-user-role">{admin && !faculty ? 'Admin (Viewing)' : (faculty?.designation || 'Faculty Member')}</p>
        </div>
      </div>

      <nav className="erp-sidebar-nav">
        <div className="erp-nav-group">
          <span className="erp-nav-group-label">Navigation</span>
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) => `erp-nav-item${isActive ? ' active' : ''}`}>
              <span className="erp-nav-icon"><Icon /></span>
              <span className="erp-nav-label">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="erp-sidebar-footer">
        <button className="erp-logout-btn" onClick={handleLogout}>
          <LogoutIcon />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default FacultySidebar;

function GridIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>; }
function UsersIcon()     { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function CalendarIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>; }
function BookIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>; }
function ClipboardIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>; }
function FileTextIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>; }
function CodeIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>; }
function FolderIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>; }
function TrophyIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>; }
function LogoutIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
