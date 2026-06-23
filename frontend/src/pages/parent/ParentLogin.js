import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const ParentLogin = () => {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', studentEmail: '' });
  const { parentLogin, parentRegister } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.mode === 'register') setMode('register');
  }, []); // eslint-disable-line

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await parentLogin(loginForm.email, loginForm.password);
      toast.success('Signed in successfully');
      navigate('/parent/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (registerForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (!registerForm.studentEmail.trim()) { toast.error('Student email is required'); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = registerForm;
      await parentRegister(payload);
      toast.success('Account created successfully');
      navigate('/parent/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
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
          <h2 style={s.leftHeading}>Parent / Guardian Portal</h2>
          <p style={s.leftSub}>Stay informed about your child's academic progress, attendance, and institutional communications.</p>
          <div style={s.features}>
            {['Real-time Attendance Monitoring', 'Leave Application Status', 'Academic Performance Overview', 'Institutional Notifications'].map((f) => (
              <div key={f} style={s.featureItem}><span style={s.featureDot} /><span>{f}</span></div>
            ))}
          </div>
        </div>
        <p style={s.leftFooter}>© {new Date().getFullYear()} Modern LMS</p>
      </div>

      <div style={s.right}>
        <div style={s.formWrap}>
          <div style={s.formHeader}>
            <h1 style={s.formTitle}>{mode === 'login' ? 'Guardian Sign In' : 'Register as Guardian'}</h1>
            <p style={s.formSub}>{mode === 'login' ? 'Access your child\'s academic dashboard' : 'Link your account to your child\'s profile'}</p>
          </div>

          <div style={s.tabRow}>
            <button style={{ ...s.tabBtn, ...(mode === 'login' ? s.tabActive : {}) }} onClick={() => setMode('login')}>Sign In</button>
            <button style={{ ...s.tabBtn, ...(mode === 'register' ? s.tabActive : {}) }} onClick={() => setMode('register')}>Register</button>
          </div>

          {mode === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" placeholder="guardian@email.com" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required autoComplete="email" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="••••••••" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px' }} disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <p style={s.demoNote}>Demo: parent1@eco.com / parent123</p>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister}>
              <div className="form-group"><label>Full Name</label><input type="text" placeholder="Guardian full name" value={registerForm.name} onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} required /></div>
              <div className="form-group"><label>Email Address</label><input type="email" placeholder="guardian@email.com" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} required /></div>
              <div className="form-group"><label>Phone Number</label><input type="text" placeholder="Contact number" value={registerForm.phone} onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })} /></div>
              <div className="form-group">
                <label>Student's Registered Email</label>
                <input type="email" placeholder="student@institution.edu" value={registerForm.studentEmail} onChange={(e) => setRegisterForm({ ...registerForm, studentEmail: e.target.value })} required />
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>Enter the email address your child used to register</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Password</label><input type="password" placeholder="Min. 6 characters" value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} required /></div>
                <div className="form-group"><label>Confirm Password</label><input type="password" placeholder="Re-enter" value={registerForm.confirmPassword} onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })} required /></div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px' }} disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          <div style={s.portalLinks}>
            <Link to="/login" style={s.portalLink}>Admin Portal</Link>
            <Link to="/student/login" style={s.portalLink}>Student Portal</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const s = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left: { width: '40%', background: '#0f172a', display: 'flex', flexDirection: 'column', padding: '40px 48px' },
  brand: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto' },
  logoMark: { width: 38, height: 38, background: '#2563eb', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName: { color: '#fff', fontWeight: 700, fontSize: '1.1rem' },
  leftContent: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40 },
  leftHeading: { color: '#f1f5f9', fontSize: '1.625rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: 12 },
  leftSub: { color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: 28 },
  features: { display: 'flex', flexDirection: 'column', gap: 10 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 10, color: '#cbd5e1', fontSize: '0.875rem' },
  featureDot: { width: 6, height: 6, borderRadius: '50%', background: '#2563eb', flexShrink: 0 },
  leftFooter: { color: '#475569', fontSize: '0.75rem' },
  right: { flex: 1, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' },
  formWrap: { width: '100%', maxWidth: 420 },
  formHeader: { marginBottom: 22 },
  formTitle: { fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em' },
  formSub: { color: '#64748b', fontSize: '0.875rem', marginTop: 4 },
  tabRow: { display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 3, marginBottom: 20 },
  tabBtn: { flex: 1, padding: '8px', border: 'none', background: 'transparent', borderRadius: 6, cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem', color: '#64748b', fontFamily: 'inherit', transition: 'all 0.15s' },
  tabActive: { background: '#fff', color: '#0f172a', fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  demoNote: { textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem', marginTop: 12, background: '#f1f5f9', padding: '7px 12px', borderRadius: 6 },
  portalLinks: { display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20, paddingTop: 16, borderTop: '1px solid #e2e8f0' },
  portalLink: { color: '#64748b', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: 500 },
};

export default ParentLogin;
