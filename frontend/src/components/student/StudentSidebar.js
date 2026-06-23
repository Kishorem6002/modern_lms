import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { path: '/student/dashboard',      label: 'Dashboard',      icon: GridIcon },
    ],
  },
  {
    label: 'Academic',
    items: [
      { path: '/student/courses',        label: 'My Courses',     icon: BookIcon },
      { path: '/student/attendance',     label: 'Attendance',     icon: CalendarIcon },
      { path: '/student/results',        label: 'My Results',     icon: ClipboardIcon },
      { path: '/student/exams',          label: 'Exam Schedule',  icon: ShieldIcon },
      { path: '/student/assignments',    label: 'Assignments',    icon: BookOpenIcon },
      { path: '/student/fees',           label: 'Fee Details',    icon: StarIcon },
    ],
  },
  {
    label: 'Engagement',
    items: [
      { path: '/student/engagement',     label: 'My Activities',  icon: TrophyIcon },
      { path: '/student/opportunities',  label: 'Opportunity Hub',icon: BriefcaseIcon },
      { path: '/student/activities',     label: 'Eco Activities', icon: ClipboardIcon },
      { path: '/student/challenges',     label: 'Challenges',     icon: StarIcon },
      { path: '/student/leaderboard',    label: 'Leaderboard',    icon: ChartIcon },
    ],
  },
  {
    label: 'Learning',
    items: [
      { path: '/student/content',        label: 'Course Content', icon: BookOpenIcon },
      { path: '/student/library',        label: 'Library',        icon: BookIcon },
    ],
  },
  {
    label: 'Services',
    items: [
      { path: '/student/leave',          label: 'Leave Request',  icon: CalendarIcon },
      { path: '/student/feedback',       label: 'Feedback',       icon: MessageIcon },
      { path: '/student/notifications',  label: 'Notifications',  icon: BellIcon },
    ],
  },
  {
    label: 'Account',
    items: [
      { path: '/student/profile',        label: 'My Profile',     icon: UserIcon },
      { path: '/student/documents',      label: 'My Documents',   icon: FileIcon },
      { path: '/student/settings',       label: 'Settings',       icon: SettingsIcon },
    ],
  },
];

const StudentSidebar = () => {
  const { student, admin, studentLogout, adminLogout } = useAuth();
  const viewer = student || admin;
  const navigate = useNavigate();
  const handleLogout = () => {
    if (student) { studentLogout(); } else { adminLogout(); }
    navigate('/login');
  };

  return (
    <aside className="erp-sidebar" style={{ '--sidebar-bg': '#0f172a' }}>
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
        <div className="erp-user-avatar">{viewer?.name?.[0] || 'S'}</div>
        <div className="erp-user-info">
          <p className="erp-user-name">{viewer?.name || 'Student'}</p>
          <p className="erp-user-role">{admin && !student ? 'Admin (Viewing)' : 'Student'}</p>
        </div>
      </div>

      <nav className="erp-sidebar-nav">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="erp-nav-group">
            <span className="erp-nav-group-label">{group.label}</span>
            {group.items.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} className={({ isActive }) => `erp-nav-item${isActive ? ' active' : ''}`}>
                <span className="erp-nav-icon"><Icon /></span>
                <span className="erp-nav-label">{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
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

export default StudentSidebar;

function GridIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>; }
function ClipboardIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>; }
function ShieldIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }
function StarIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }
function TrophyIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>; }
function ChartIcon()     { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>; }
function BriefcaseIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>; }
function BookOpenIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>; }
function BookIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>; }
function CalendarIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>; }
function MessageIcon()   { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>; }
function BellIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function UserIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function FileIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>; }
function SettingsIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"/></svg>; }
function LogoutIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
