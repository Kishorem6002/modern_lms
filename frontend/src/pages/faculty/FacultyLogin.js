import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import API from '../../api/axios';

const DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'HOD & Professor', 'Lecturer', 'Lab Instructor'];

const blankReg = { name: '', email: '', password: '', confirmPassword: '', employeeId: '', department: '', designation: 'Assistant Professor', phone: '' };

const FacultyLogin = () => {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState(blankReg);
  const [departments, setDepartments] = useState([]);
  const [deptLoading, setDeptLoading] = useState(true);
  const [deptError, setDeptError] = useState(false);

  const { facultyLogin, facultyRegister } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.mode === 'register') setMode('register');
  }, []); // eslint-disable-line

  useEffect(() => {
    setDeptError(false);
    setDeptLoading(true);
    API.get('/departments')
      .then((res) => setDepartments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setDeptError(true))
      .finally(() => setDeptLoading(false));
  }, []);

  const setReg = (key, val) => setRegForm((f) => ({ ...f, [key]: val }));

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) return toast.error('Email and password are required');
    setLoading(true);
    try {
      await facultyLogin(loginForm.email, loginForm.password);
      toast.success('Signed in successfully');
      navigate('/faculty/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regForm.name.trim()) return toast.error('Full name is required');
    if (!regForm.email.trim()) return toast.error('Email is required');
    if (!regForm.department) return toast.error('Department is required');
    if (!regForm.password) return toast.error('Password is required');
    if (regForm.password.length < 8) return toast.error('Password must be at least 8 characters');
    if (regForm.password !== regForm.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = regForm;
      await facultyRegister(payload);
      toast.success('Account created! Welcome to Faculty Portal.');
      navigate('/faculty/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      {/* Left panel */}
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
          <h2 style={s.leftHeading}>Faculty Portal</h2>
          <p style={s.leftSub}>Manage your courses, students, attendance, exams and assignments from one place.</p>
          <div style={s.featureList}>
            {['Course & Curriculum Management', 'Student Attendance Tracking', 'Exam Creation & Grading', 'Assignment Management', 'Department Analytics'].map((f) => (
              <div key={f} style={s.featureItem}><span style={s.dot} /><span>{f}</span></div>
            ))}
          </div>
        </div>
        <p style={s.copy}>© {new Date().getFullYear()} Modern LMS. All rights reserved.</p>
      </div>

      {/* Right panel */}
      <div style={s.right}>
        <div style={s.formWrap}>
          {/* Role indicator */}
          <div style={s.roleIndicator}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span>Faculty Portal</span>
          </div>

          <div style={s.formHead}>
            <h1 style={s.formTitle}>{mode === 'login' ? 'Faculty Sign In' : 'Create Faculty Account'}</h1>
            <p style={s.formSub}>{mode === 'login' ? 'Sign in to access your faculty dashboard' : 'Register to join the faculty portal'}</p>
          </div>

          {/* Tabs */}
          <div style={s.tabRow}>
            <button style={{ ...s.tabBtn, ...(mode === 'login' ? s.tabActive : {}) }} onClick={() => setMode('login')}>Sign In</button>
            <button style={{ ...s.tabBtn, ...(mode === 'register' ? s.tabActive : {}) }} onClick={() => setMode('register')}>Register</button>
          </div>

          {/* ── LOGIN FORM ── */}
          {mode === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <EmailIcon style={s.inputIcon} />
                  <input
                    type="email"
                    placeholder="faculty@college.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    style={{ paddingLeft: 36 }}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <LockIcon style={s.inputIcon} />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    style={{ paddingLeft: 36, paddingRight: 40 }}
                    required
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} style={s.eyeBtn}>
                    <EyeIcon open={showPwd} />
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} style={{ ...s.submitBtn, background: '#7c3aed', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Signing in...' : 'Sign In as Faculty'}
              </button>
              <p style={s.switchNote}>
                New faculty?{' '}
                <button type="button" onClick={() => setMode('register')} style={{ ...s.switchLink, color: '#7c3aed' }}>
                  Register here
                </button>
              </p>
            </form>
          )}

          {/* ── REGISTER FORM ── */}
          {mode === 'register' && (
            <form onSubmit={handleRegister}>
              <div style={s.grid2}>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    placeholder="Dr. John Smith"
                    value={regForm.name}
                    onChange={(e) => setReg('name', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    placeholder="faculty@college.com"
                    value={regForm.email}
                    onChange={(e) => setReg('email', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Employee ID</label>
                  <input
                    type="text"
                    placeholder="e.g. F001"
                    value={regForm.employeeId}
                    onChange={(e) => setReg('employeeId', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    placeholder="10-digit number"
                    value={regForm.phone}
                    onChange={(e) => setReg('phone', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Department *</label>
                  <select value={regForm.department} onChange={(e) => setReg('department', e.target.value)} required>
                    <option value="" disabled hidden>Select department</option>
                    {deptLoading && <option value="" disabled>Loading departments...</option>}
                    {!deptLoading && deptError && <option value="" disabled>Error loading departments</option>}
                    {!deptLoading && !deptError && departments.length === 0 && <option value="" disabled>No departments found — contact admin</option>}
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Designation</label>
                  <select value={regForm.designation} onChange={(e) => setReg('designation', e.target.value)}>
                    {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showRegPwd ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
                      value={regForm.password}
                      onChange={(e) => setReg('password', e.target.value)}
                      required
                      style={{ paddingRight: 40 }}
                    />
                    <button type="button" onClick={() => setShowRegPwd(!showRegPwd)} style={s.eyeBtn}>
                      <EyeIcon open={showRegPwd} />
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    placeholder="Re-enter password"
                    value={regForm.confirmPassword}
                    onChange={(e) => setReg('confirmPassword', e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} style={{ ...s.submitBtn, background: '#7c3aed', opacity: loading ? 0.7 : 1, marginTop: 4 }}>
                {loading ? 'Creating account...' : 'Create Faculty Account'}
              </button>
              <p style={s.switchNote}>
                Already registered?{' '}
                <button type="button" onClick={() => setMode('login')} style={{ ...s.switchLink, color: '#7c3aed' }}>
                  Sign in here
                </button>
              </p>
            </form>
          )}

          <div style={s.portalLinks}>
            <Link to="/login" style={s.portalLink}>Admin Portal</Link>
            <Link to="/student/login" style={s.portalLink}>Student Portal</Link>
            <Link to="/parent/login" style={s.portalLink}>Parent Portal</Link>
          </div>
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
  left:         { width: '40%', background: '#0f172a', display: 'flex', flexDirection: 'column', padding: '40px 48px' },
  brand:        { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto' },
  logoMark:     { width: 38, height: 38, background: '#7c3aed', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName:    { color: '#fff', fontWeight: 700, fontSize: '1.1rem' },
  leftContent:  { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40 },
  leftHeading:  { color: '#f1f5f9', fontSize: '1.625rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: 12 },
  leftSub:      { color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: 28 },
  featureList:  { display: 'flex', flexDirection: 'column', gap: 10 },
  featureItem:  { display: 'flex', alignItems: 'center', gap: 10, color: '#cbd5e1', fontSize: '0.875rem' },
  dot:          { width: 6, height: 6, borderRadius: '50%', background: '#7c3aed', flexShrink: 0 },
  copy:         { color: '#475569', fontSize: '0.75rem' },
  right:        { flex: 1, background: '#f8fafc', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' },
  formWrap:     { width: '100%', maxWidth: 480 },
  roleIndicator:{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#f5f3ff', color: '#7c3aed', marginBottom: 12 },
  formHead:     { marginBottom: 20 },
  formTitle:    { fontSize: '1.375rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em' },
  formSub:      { color: '#64748b', fontSize: '0.875rem', marginTop: 4 },
  tabRow:       { display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 3, marginBottom: 24 },
  tabBtn:       { flex: 1, padding: '9px', border: 'none', background: 'transparent', borderRadius: 6, cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem', color: '#64748b', fontFamily: 'inherit', transition: 'all 0.15s' },
  tabActive:    { background: '#fff', color: '#0f172a', fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  inputIcon:    { position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' },
  eyeBtn:       { position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: 0 },
  submitBtn:    { width: '100%', padding: '11px', border: 'none', borderRadius: 8, color: '#fff', fontWeight: 600, fontSize: '0.9375rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity 0.15s', marginTop: 4 },
  grid2:        { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' },
  switchNote:   { textAlign: 'center', fontSize: '0.8125rem', color: '#64748b', marginTop: 14 },
  switchLink:   { background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.8125rem', fontFamily: 'inherit', padding: 0 },
  portalLinks:  { display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20, paddingTop: 16, borderTop: '1px solid #e2e8f0' },
  portalLink:   { color: '#64748b', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: 500 },
};

export default FacultyLogin;
