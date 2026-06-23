import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: GridIcon },
    ],
  },
  {
    label: 'Academic',
    items: [
      { path: '/students',           label: 'Students',          icon: UsersIcon },
      { path: '/faculty-management', label: 'Faculty',           icon: UsersIcon },
      { path: '/people',             label: 'Students & Faculty', icon: PeopleIcon },
      { path: '/departments',        label: 'Departments',       icon: LayersIcon },
      { path: '/courses',            label: 'Courses',           icon: BookIcon },
      { path: '/attendance',         label: 'Attendance',        icon: CalendarIcon },
      { path: '/exams',              label: 'Exams',             icon: ClipboardIcon },
      { path: '/fees',               label: 'Fees',              icon: FileTextIcon },
    ],
  },
  {
    label: 'Engagement',
    items: [
      { path: '/engagement',    label: 'Engagement Hub',  icon: TrophyIcon },
      { path: '/activities',    label: 'Activities',      icon: ClipboardIcon },
      { path: '/challenges',    label: 'Challenges',      icon: StarIcon },
      { path: '/leaderboard',   label: 'Leaderboard',     icon: ChartBarIcon },
    ],
  },
  {
    label: 'Administration',
    items: [
      { path: '/leave-requests',label: 'Leave Requests',  icon: FileTextIcon },
      { path: '/feedback',      label: 'Feedback',        icon: MessageIcon },
      { path: '/notifications', label: 'Notifications',   icon: BellIcon },
    ],
  },
  {
    label: 'Resources',
    items: [
      { path: '/library',       label: 'Library',         icon: BookIcon },
      { path: '/content',       label: 'Content',         icon: LayersIcon },
    ],
  },
  {
    label: 'Reports',
    items: [
      { path: '/analytics',     label: 'Analytics',       icon: TrendingIcon },
      { path: '/reports',       label: 'Reports',         icon: DownloadIcon },
    ],
  },
];

const Sidebar = ({ collapsed, onToggle }) => {
  const { admin, adminLogout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { adminLogout(); navigate('/login'); };

  return (
    <aside className={`erp-sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Logo */}
      <div className="erp-sidebar-logo">
        <div className="erp-logo-mark">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="8" height="8" rx="1.5" fill="#fff" opacity="0.9"/>
            <rect x="13" y="3" width="8" height="8" rx="1.5" fill="#fff" opacity="0.6"/>
            <rect x="3" y="13" width="8" height="8" rx="1.5" fill="#fff" opacity="0.6"/>
            <rect x="13" y="13" width="8" height="8" rx="1.5" fill="#fff" opacity="0.3"/>
          </svg>
        </div>
        {!collapsed && <span className="erp-logo-text">Modern LMS</span>}
        <button className="erp-collapse-btn" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
          <ChevronIcon dir={collapsed ? 'right' : 'left'} />
        </button>
      </div>

      {/* User info */}
      {!collapsed && (
        <div className="erp-sidebar-user">
          <div className="erp-user-avatar">{admin?.name?.[0] || 'A'}</div>
          <div className="erp-user-info">
            <p className="erp-user-name">{admin?.name || 'Administrator'}</p>
            <p className="erp-user-role">System Admin</p>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="erp-sidebar-nav">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="erp-nav-group">
            {!collapsed && <span className="erp-nav-group-label">{group.label}</span>}
            {group.items.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                title={collapsed ? label : undefined}
                className={({ isActive }) => `erp-nav-item${isActive ? ' active' : ''}`}
              >
                <span className="erp-nav-icon"><Icon /></span>
                {!collapsed && <span className="erp-nav-label">{label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="erp-sidebar-footer">
        <button className="erp-logout-btn" onClick={handleLogout} title={collapsed ? 'Logout' : undefined}>
          <LogoutIcon />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

/* ── Inline SVG Icons (outline style) ── */
function GridIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
}
function UsersIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
function PeopleIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>;
}
function CalendarIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
}
function ClipboardIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>;
}
function StarIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
}
function TrophyIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>;
}
function ChartBarIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
}
function FileTextIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;
}
function MessageIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}
function BellIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
}
function BookIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
}
function LayersIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>;
}
function TrendingIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
}
function DownloadIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;
}
function LogoutIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
}
function ChevronIcon({ dir }) {
  const r = dir === 'right' ? 0 : 180;
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${r}deg)`, transition: 'transform 0.2s' }}><polyline points="15 18 9 12 15 6"/></svg>;
}
