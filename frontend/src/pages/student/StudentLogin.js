import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import API from '../../api/axios';

/* ── Constants ── */
const PROGRAMS    = ['B.Tech', 'B.Sc', 'B.Com', 'BCA', 'MBA', 'MCA', 'M.Tech', 'M.Sc', 'Ph.D', 'Other'];
const YEARS       = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const SEMESTERS   = ['1', '2', '3', '4', '5', '6', '7', '8'];
const GENDERS     = ['Male', 'Female', 'Other'];

const STEPS = ['Basic Info', 'Academic Details', 'Contact Info', 'Credentials'];

const emptyReg = {
  name: '', email: '',
  registerNumber: '', department: '', program: '', batch: '', yearOfJoining: '', academicYear: '', semester: '',
  phone: '', dateOfBirth: '', gender: '', address: '',
  guardianName: '', guardianPhone: '', guardianRelation: '',
  password: '', confirmPassword: '',
};

/* ── Validation per step ── */
const validate = (step, form) => {
  if (step === 0) {
    if (!form.name.trim())  return 'Full name is required';
    if (!form.email.trim()) return 'Email address is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address';
  }
  if (step === 1) {
    if (!form.department) return 'Department is required';
    if (!form.program)    return 'Program is required';
    if (!form.batch.trim()) return 'Batch is required (e.g. 2023-2027)';
    if (!form.academicYear) return 'Current academic year is required';
    if (!form.semester)     return 'Semester is required';
  }
  if (step === 3) {
    if (!form.password)                          return 'Password is required';
    if (form.password.length < 8)                return 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword)  return 'Passwords do not match';
  }
  return null;
};

/* ── Component ── */
const StudentLogin = () => {
  const [mode, setMode] = useState('login');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [form, setForm] = useState(emptyReg);
  const [departments, setDepartments] = useState([]);
  const [deptLoading, setDeptLoading] = useState(true);
  const [deptError, setDeptError] = useState(false);

  const { studentLogin, studentRegister } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.mode === 'register') setMode('register');
  }, []); // eslint-disable-line

  useEffect(() => {
    API.get('/departments')
      .then((res) => setDepartments(res.data))
      .catch(() => setDeptError(true))
      .finally(() => setDeptLoading(false));
  }, []);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  /* Login */
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await studentLogin(loginForm.email, loginForm.password);
      toast.success('Signed in successfully');
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  /* Step navigation */
  const handleNext = () => {
    const err = validate(step, form);
    if (err) { toast.error(err); return; }
    setStep((s) => s + 1);
  };

  const handleBack = () => setStep((s) => s - 1);

  /* Final submit */
  const handleRegister = async () => {
    const err = validate(3, form);
    if (err) { toast.error(err); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = form;
      await studentRegister(payload);
      toast.success('Account created successfully');
      navigate('/student/dashboard');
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
          <h2 style={s.leftHeading}>Student Portal</h2>
          <p style={s.leftSub}>Access your academic records, submit activities, manage leave, and track your progress.</p>
          <div style={s.featureList}>
            {['Academic Records & Transcripts', 'Attendance Monitoring', 'Leave Management', 'Library & Digital Resources', 'Contest & Activity Participation'].map((f) => (
              <div key={f} style={s.featureItem}><span style={s.dot} /><span>{f}</span></div>
            ))}
          </div>
        </div>
        <p style={s.copy}>© {new Date().getFullYear()} Modern LMS. All rights reserved.</p>
      </div>

      {/* Right panel */}
      <div style={s.right}>
        <div style={s.formWrap}>
          {/* Tab switcher */}
          <div style={s.tabRow}>
            <button style={{ ...s.tabBtn, ...(mode === 'login' ? s.tabActive : {}) }} onClick={() => { setMode('login'); setStep(0); }}>Sign In</button>
            <button style={{ ...s.tabBtn, ...(mode === 'register' ? s.tabActive : {}) }} onClick={() => { setMode('register'); setStep(0); }}>Register</button>
          </div>

          {/* ── LOGIN ── */}
          {mode === 'login' && (
            <>
              <div style={s.formHead}>
                <h1 style={s.formTitle}>Student Sign In</h1>
                <p style={s.formSub}>Sign in to access your student portal</p>
              </div>
              <form onSubmit={handleLogin}>
                <Field label="Institutional Email">
                  <input type="email" placeholder="student@institution.edu" value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required autoComplete="email" />
                </Field>
                <Field label="Password">
                  <div style={{ position: 'relative' }}>
                    <input type={showPwd ? 'text' : 'password'} placeholder="Enter your password"
                      value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      required style={{ paddingRight: 40 }} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} style={s.eyeBtn}>
                      <EyeIcon open={showPwd} />
                    </button>
                  </div>
                </Field>
                <button type="submit" className="btn btn-primary" style={s.submitBtn} disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
              <p style={s.demo}>Demo: aarav@student.com / student123</p>
            </>
          )}

          {/* ── REGISTER ── */}
          {mode === 'register' && (
            <>
              <div style={s.formHead}>
                <h1 style={s.formTitle}>Create Student Account</h1>
                <p style={s.formSub}>Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
              </div>

              {/* Stepper */}
              <div style={s.stepper}>
                {STEPS.map((label, i) => (
                  <React.Fragment key={label}>
                    <div style={s.stepItem}>
                      <div style={{ ...s.stepCircle, ...(i < step ? s.stepDone : i === step ? s.stepActive : s.stepPending) }}>
                        {i < step ? <CheckSvg /> : <span>{i + 1}</span>}
                      </div>
                      <span style={{ ...s.stepLabel, color: i <= step ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: i === step ? 600 : 400 }}>{label}</span>
                    </div>
                    {i < STEPS.length - 1 && <div style={{ ...s.stepLine, background: i < step ? 'var(--accent)' : 'var(--border)' }} />}
                  </React.Fragment>
                ))}
              </div>

              {/* Step 0 — Basic Info */}
              {step === 0 && (
                <div>
                  <Field label="Full Name *">
                    <input type="text" placeholder="As per official records" value={form.name} onChange={(e) => set('name', e.target.value)} required />
                  </Field>
                  <Field label="Institutional Email *">
                    <input type="email" placeholder="student@institution.edu" value={form.email} onChange={(e) => set('email', e.target.value)} required />
                  </Field>
                  <Field label="Register Number / Student ID">
                    <input type="text" placeholder="e.g. CS2023001" value={form.registerNumber} onChange={(e) => set('registerNumber', e.target.value)} />
                  </Field>
                </div>
              )}

              {/* Step 1 — Academic Details */}
              {step === 1 && (
                <div>
                  <div style={s.grid2}>
                    <Field label="Department *">
                      <select value={form.department} onChange={(e) => set('department', e.target.value)} required disabled={deptLoading}>
                        <option value="">{deptLoading ? 'Loading departments...' : deptError ? 'Failed to load — retry' : 'Select Department'}</option>
                        {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                        {!deptLoading && departments.length === 0 && !deptError && <option disabled>No departments found — contact admin</option>}
                      </select>
                    </Field>
                    <Field label="Program / Course *">
                      <select value={form.program} onChange={(e) => set('program', e.target.value)} required>
                        <option value="">Select Program</option>
                        {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </Field>
                    <Field label="Batch *">
                      <input type="text" placeholder="e.g. 2023-2027" value={form.batch} onChange={(e) => set('batch', e.target.value)} required />
                    </Field>
                    <Field label="Year of Joining">
                      <input type="text" placeholder="e.g. 2023" value={form.yearOfJoining} onChange={(e) => set('yearOfJoining', e.target.value)} />
                    </Field>
                    <Field label="Current Academic Year *">
                      <select value={form.academicYear} onChange={(e) => set('academicYear', e.target.value)} required>
                        <option value="">Select Year</option>
                        {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </Field>
                    <Field label="Current Semester *">
                      <select value={form.semester} onChange={(e) => set('semester', e.target.value)} required>
                        <option value="">Select Semester</option>
                        {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
                      </select>
                    </Field>
                  </div>
                </div>
              )}

              {/* Step 2 — Contact Info */}
              {step === 2 && (
                <div>
                  <div style={s.grid2}>
                    <Field label="Phone Number">
                      <input type="tel" placeholder="10-digit mobile number" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                    </Field>
                    <Field label="Date of Birth">
                      <input type="date" value={form.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} />
                    </Field>
                    <Field label="Gender">
                      <select value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                        <option value="">Select Gender</option>
                        {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Field label="Address">
                    <textarea placeholder="Residential address" value={form.address} onChange={(e) => set('address', e.target.value)} rows={2} />
                  </Field>
                  <p style={s.sectionLabel}>Guardian / Parent Details</p>
                  <div style={s.grid2}>
                    <Field label="Guardian Name">
                      <input type="text" placeholder="Full name" value={form.guardianName} onChange={(e) => set('guardianName', e.target.value)} />
                    </Field>
                    <Field label="Guardian Phone">
                      <input type="tel" placeholder="Contact number" value={form.guardianPhone} onChange={(e) => set('guardianPhone', e.target.value)} />
                    </Field>
                    <Field label="Relation">
                      <input type="text" placeholder="e.g. Father, Mother" value={form.guardianRelation} onChange={(e) => set('guardianRelation', e.target.value)} />
                    </Field>
                  </div>
                </div>
              )}

              {/* Step 3 — Credentials */}
              {step === 3 && (
                <div>
                  <Field label="Password *">
                    <div style={{ position: 'relative' }}>
                      <input type={showPwd ? 'text' : 'password'} placeholder="Minimum 8 characters"
                        value={form.password} onChange={(e) => set('password', e.target.value)} required style={{ paddingRight: 40 }} />
                      <button type="button" onClick={() => setShowPwd(!showPwd)} style={s.eyeBtn}><EyeIcon open={showPwd} /></button>
                    </div>
                  </Field>
                  <Field label="Confirm Password *">
                    <input type="password" placeholder="Re-enter password"
                      value={form.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} required />
                  </Field>
                  <div style={s.reviewBox}>
                    <p style={s.reviewTitle}>Registration Summary</p>
                    {[
                      ['Name', form.name], ['Email', form.email], ['Register No.', form.registerNumber || '—'],
                      ['Department', departments.find((d) => d._id === form.department)?.name || form.department || '—'],
                      ['Program', form.program], ['Batch', form.batch],
                      ['Academic Year', form.academicYear], ['Semester', form.semester ? `Semester ${form.semester}` : '—'],
                    ].map(([k, v]) => (
                      <div key={k} style={s.reviewRow}>
                        <span style={s.reviewKey}>{k}</span>
                        <span style={s.reviewVal}>{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation buttons */}
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                {step > 0 && (
                  <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={handleBack}>Back</button>
                )}
                {step < STEPS.length - 1 ? (
                  <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleNext}>Continue</button>
                ) : (
                  <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleRegister} disabled={loading}>
                    {loading ? 'Creating account...' : 'Create Account'}
                  </button>
                )}
              </div>
            </>
          )}

          <div style={s.portalLinks}>
            <Link to="/login" style={s.portalLink}>Admin Portal</Link>
            <Link to="/parent/login" style={s.portalLink}>Parent Portal</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Sub-components ── */
const Field = ({ label, children }) => (
  <div className="form-group">
    <label>{label}</label>
    {children}
  </div>
);

const EyeIcon = ({ open }) => open
  ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
  : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;

const CheckSvg = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;

/* ── Styles ── */
const s = {
  page:        { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left:        { width: '38%', background: '#0f172a', display: 'flex', flexDirection: 'column', padding: '40px 44px' },
  brand:       { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto' },
  logoMark:    { width: 38, height: 38, background: '#2563eb', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName:   { color: '#fff', fontWeight: 700, fontSize: '1.1rem' },
  leftContent: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40 },
  leftHeading: { color: '#f1f5f9', fontSize: '1.625rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: 12 },
  leftSub:     { color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: 28 },
  featureList: { display: 'flex', flexDirection: 'column', gap: 10 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 10, color: '#cbd5e1', fontSize: '0.875rem' },
  dot:         { width: 6, height: 6, borderRadius: '50%', background: '#2563eb', flexShrink: 0 },
  copy:        { color: '#475569', fontSize: '0.75rem' },
  right:       { flex: 1, background: '#f8fafc', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' },
  formWrap:    { width: '100%', maxWidth: 480 },
  tabRow:      { display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 3, marginBottom: 24 },
  tabBtn:      { flex: 1, padding: '9px', border: 'none', background: 'transparent', borderRadius: 6, cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem', color: '#64748b', fontFamily: 'inherit', transition: 'all 0.15s' },
  tabActive:   { background: '#fff', color: '#0f172a', fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  formHead:    { marginBottom: 20 },
  formTitle:   { fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em' },
  formSub:     { color: '#64748b', fontSize: '0.875rem', marginTop: 4 },
  submitBtn:   { width: '100%', justifyContent: 'center', padding: '10px', marginTop: 4 },
  demo:        { textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem', marginTop: 12, background: '#f1f5f9', padding: '7px 12px', borderRadius: 6 },
  eyeBtn:      { position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' },
  stepper:     { display: 'flex', alignItems: 'center', marginBottom: 24, gap: 0 },
  stepItem:    { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 },
  stepCircle:  { width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600, transition: 'all 0.2s' },
  stepActive:  { background: '#2563eb', color: '#fff', boxShadow: '0 0 0 3px rgba(37,99,235,0.2)' },
  stepDone:    { background: '#16a34a', color: '#fff' },
  stepPending: { background: '#e2e8f0', color: '#94a3b8' },
  stepLabel:   { fontSize: '0.6875rem', textAlign: 'center', whiteSpace: 'nowrap' },
  stepLine:    { flex: 1, height: 2, marginBottom: 20, transition: 'background 0.2s' },
  grid2:       { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' },
  sectionLabel:{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '16px 0 10px', paddingTop: 12, borderTop: '1px solid var(--border)' },
  reviewBox:   { background: '#f8fafc', border: '1px solid var(--border)', borderRadius: 8, padding: '14px 16px', marginTop: 16 },
  reviewTitle: { fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10 },
  reviewRow:   { display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)', fontSize: '0.8125rem' },
  reviewKey:   { color: 'var(--text-secondary)', fontWeight: 500 },
  reviewVal:   { color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right', maxWidth: '60%' },
  portalLinks: { display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20, paddingTop: 16, borderTop: '1px solid #e2e8f0' },
  portalLink:  { color: '#64748b', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: 500 },
};

export default StudentLogin;
