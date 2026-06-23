import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ROLES = [
  {
    key: 'admin',
    label: 'Admin',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    color: '#2563eb', bg: '#eff6ff',
    redirect: '/dashboard',
    description: 'Full system control & analytics',
  },
  {
    key: 'faculty',
    label: 'Faculty',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    color: '#7c3aed', bg: '#f5f3ff',
    portalLink: '/faculty/login',
    description: 'Manage students, attendance & grades',
    features: ['Course & Curriculum Management', 'Student Attendance Tracking', 'Exam Creation & Grading', 'Assignment Management'],
  },
  {
    key: 'student',
    label: 'Student',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
    color: '#059669', bg: '#f0fdf4',
    portalLink: '/student/login',
    description: 'View results, attendance & assignments',
    features: ['Academic Records & Transcripts', 'Attendance Monitoring', 'Leave Management', 'Library & Digital Resources'],
  },
  {
    key: 'parent',
    label: 'Parent',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    color: '#d97706', bg: '#fffbeb',
    portalLink: '/parent/login',
    description: "Monitor your child's progress",
    features: ['Real-time Attendance Monitoring', 'Leave Application Status', 'Academic Performance Overview', 'Institutional Notifications'],
  },
];

const UnifiedLogin = () => {
  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const active = ROLES.find((r) => r.key === role);

  const handleRoleChange = (key) => {
    setRole(key);
    setEmail('');
    setPassword('');
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminLogin(email, password);
      toast.success('Signed in successfully');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      {/* ── Left panel ── */}
      <div style={s.left}>
        <div style={s.brand}>
          <div style={s.logoMark}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="8" height="8" rx="1.5" fill="#fff" opacity="0.9"/>
              <rect x="13" y="3" width="8" height="8" rx="1.5" fill="#fff" opacity="0.6"/>
              <rect x="3" y="13" width="8" height="8" rx="1.5" fill="#fff" opacity="0.6"/>
              <rect x="13" y="13" width="8" height="8" rx="1.5" fill="#fff" opacity="0.3"/>
            </svg>
          </div>
          <span style={s.brandName}>Modern LMS</span>
        </div>

        <div style={s.leftContent}>
          <h2 style={s.leftHeading}>College Campus Management Platform</h2>
          <p style={s.leftSub}>A unified ERP system for academic administration, learning management, and institutional analytics.</p>
          <div style={s.roleCards}>
            {ROLES.map((r) => (
              <div key={r.key} onClick={() => handleRoleChange(r.key)}
                style={{ ...s.roleCard, ...(role === r.key ? { ...s.roleCardActive, borderColor: r.color, background: r.color + '18' } : {}) }}>
                <div style={{ ...s.roleCardIcon, color: r.color, background: r.bg }}>{r.icon}</div>
                <div>
                  <p style={{ ...s.roleCardLabel, color: role === r.key ? '#f1f5f9' : '#cbd5e1' }}>{r.label}</p>
                  <p style={s.roleCardDesc}>{r.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p style={s.leftFooter}>© {new Date().getFullYear()} Modern LMS. All rights reserved.</p>
      </div>

      {/* ── Right panel ── */}
      <div style={s.right}>
        <div style={s.formWrap}>

          {/* Role tabs */}
          <div style={s.tabRow}>
            {ROLES.map((r) => (
              <button key={r.key} onClick={() => handleRoleChange(r.key)}
                style={{ ...s.tabBtn, ...(role === r.key ? { ...s.tabActive, background: r.color, color: '#fff', borderColor: r.color } : {}) }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>{r.icon}{r.label}</span>
              </button>
            ))}
          </div>

          {/* Role indicator */}
          <div style={{ ...s.roleIndicator, background: active.bg, color: active.color }}>
            {active.icon}
            <span style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{active.label} Portal</span>
          </div>

          {/* ── ADMIN: Login form ── */}
          {role === 'admin' && (
            <>
              <div style={s.formHeader}>
                <h1 style={s.formTitle}>Admin Sign In</h1>
                <p style={s.formSub}>Sign in to access the administration panel</p>
              </div>
              <form onSubmit={handleAdminLogin}>
                <div className="form-group">
                  <label>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <EmailIcon style={s.inputIcon} />
                    <input type="email" placeholder="admin@college.edu"
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      style={{ paddingLeft: 36 }} required autoComplete="email" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <div style={{ position: 'relative' }}>
                    <LockIcon style={s.inputIcon} />
                    <input type={showPwd ? 'text' : 'password'} placeholder="Enter your password"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingLeft: 36, paddingRight: 40 }} required autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} style={s.eyeBtn}>
                      <EyeIcon open={showPwd} />
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  style={{ ...s.submitBtn, background: active.color, opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Signing in...' : 'Sign In as Admin'}
                </button>
              </form>
              <div style={s.infoBox}>
                <span style={s.infoLabel}>ℹ️ Note:</span>
                <span style={s.infoText}>Create admin account via API registration endpoint</span>
              </div>
            </>
          )}

          {/* ── NON-ADMIN: Portal redirect card ── */}
          {role !== 'admin' && (
            <>
              <div style={s.formHeader}>
                <h1 style={s.formTitle}>{active.label} Portal</h1>
                <p style={s.formSub}>{active.description}</p>
              </div>

              {/* Feature list */}
              <div style={{ ...s.featureBox, borderColor: active.color + '40', background: active.bg }}>
                {active.features.map((f) => (
                  <div key={f} style={s.featureRow}>
                    <span style={{ ...s.featureDot, background: active.color }} />
                    <span style={{ fontSize: '0.875rem', color: '#334155' }}>{f}</span>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={s.actionRow}>
                <Link to={active.portalLink} style={{ ...s.actionBtn, background: active.color, color: '#fff', textDecoration: 'none' }}>
                  Sign In
                </Link>
                <Link to={active.portalLink} state={{ mode: 'register' }} style={{ ...s.actionBtn, background: 'transparent', color: active.color, border: `1.5px solid ${active.color}`, textDecoration: 'none' }}>
                  Register
                </Link>
              </div>

              <p style={s.redirectNote}>
                You will be taken to the dedicated <strong>{active.label}</strong> portal where you can sign in or create a new account.
              </p>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

/* ── Icons ── */
const EmailIcon = ({ style }) => (
  <svg style={style} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);
const LockIcon = ({ style }) => (
  <svg style={style} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
    <rect x="3" y="11" width="18" height="11" rx="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const EyeIcon = ({ open }) => open
  ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
  : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;

/* ── Styles ── */
const s = {
  page:         { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left:         { width: '44%', background: '#0f172a', display: 'flex', flexDirection: 'column', padding: '40px 48px' },
  brand:        { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 },
  logoMark:     { width: 38, height: 38, background: '#2563eb', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName:    { color: '#fff', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.01em' },
  leftContent:  { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  leftHeading:  { color: '#f1f5f9', fontSize: '1.625rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: 12 },
  leftSub:      { color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: 32 },
  leftFooter:   { color: '#475569', fontSize: '0.75rem', marginTop: 32 },
  roleCards:    { display: 'flex', flexDirection: 'column', gap: 10 },
  roleCard:     { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 10, border: '1px solid #1e293b', cursor: 'pointer', transition: 'all 0.15s' },
  roleCardActive: { border: '1px solid' },
  roleCardIcon: { width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  roleCardLabel:{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 },
  roleCardDesc: { color: '#64748b', fontSize: '0.75rem' },
  right:        { flex: 1, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' },
  formWrap:     { width: '100%', maxWidth: 460 },
  tabRow:       { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' },
  tabBtn:       { flex: 1, minWidth: 80, padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontWeight: 500, fontSize: '0.8rem', color: '#64748b', fontFamily: 'inherit', background: '#fff', transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  tabActive:    { fontWeight: 600, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' },
  roleIndicator:{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, marginBottom: 14 },
  formHeader:   { marginBottom: 20 },
  formTitle:    { fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em', marginBottom: 4 },
  formSub:      { color: '#64748b', fontSize: '0.875rem' },
  inputIcon:    { position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' },
  eyeBtn:       { position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: 0 },
  submitBtn:    { width: '100%', padding: '11px', border: 'none', borderRadius: 8, color: '#fff', fontWeight: 600, fontSize: '0.9375rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity 0.15s' },
  infoBox:      { display: 'flex', alignItems: 'center', gap: 8, background: '#f1f5f9', borderRadius: 8, padding: '10px 14px', marginTop: 14 },
  infoLabel:    { fontSize: '0.8rem', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' },
  infoText:     { fontSize: '0.8rem', color: '#64748b' },
  featureBox:   { border: '1px solid', borderRadius: 10, padding: '14px 16px', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 },
  featureRow:   { display: 'flex', alignItems: 'center', gap: 10 },
  featureDot:   { width: 7, height: 7, borderRadius: '50%', flexShrink: 0 },
  actionRow:    { display: 'flex', gap: 12, marginBottom: 16 },
  actionBtn:    { flex: 1, padding: '11px', borderRadius: 8, fontWeight: 600, fontSize: '0.9375rem', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center', transition: 'opacity 0.15s', display: 'block' },
  redirectNote: { fontSize: '0.8125rem', color: '#94a3b8', textAlign: 'center', lineHeight: 1.5 },
};

export default UnifiedLogin;
