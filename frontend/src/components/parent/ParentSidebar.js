import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { path: '/parent/dashboard',     label: 'Dashboard',       icon: GridIcon },
  { path: '/parent/attendance',    label: 'Attendance',      icon: CalendarIcon },
  { path: '/parent/results',       label: 'Results',         icon: FileTextIcon },
  { path: '/parent/exams',         label: 'Exam Schedule',   icon: ShieldIcon },
  { path: '/parent/meetings',      label: 'Consultation',    icon: UsersIcon },
  { path: '/parent/leaves',        label: 'Leave Status',    icon: FileTextIcon },
  { path: '/parent/notifications', label: 'Notifications',   icon: BellIcon },
];

function UsersIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function ShieldIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }

const ParentSidebar = () => {
  const { parent, parentLogout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { parentLogout(); navigate('/login'); };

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
        <div className="erp-user-avatar">{parent?.name?.[0] || 'P'}</div>
        <div className="erp-user-info">
          <p className="erp-user-name">{parent?.name || 'Parent'}</p>
          <p className="erp-user-role">Guardian — {parent?.student?.name || 'Student'}</p>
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

export default ParentSidebar;

function GridIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>; }
function CalendarIcon(){ return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>; }
function FileTextIcon(){ return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>; }
function BellIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function LogoutIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
