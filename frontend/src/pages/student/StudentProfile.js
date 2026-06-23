import React, { useEffect, useState, useRef } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const GENDERS = ['Male', 'Female', 'Other'];
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const BASE_URL = API_URL.replace('/api', '');

const StudentProfile = () => {
  const [profile, setProfile]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [editSection, setEditSection] = useState(null);
  const [form, setForm]             = useState({});
  const [saving, setSaving]         = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoPreview, setPhotoPreview]     = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    API.get('/student-portal/profile')
      .then((res) => { setProfile(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  /* ── Photo handling ── */
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('File size must be under 2 MB'); return; }
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) { toast.error('Only JPG, PNG, or WEBP images are allowed'); return; }
    setPhotoPreview(URL.createObjectURL(file));
    handlePhotoUpload(file);
  };

  const handlePhotoUpload = async (file) => {
    setPhotoUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const { data } = await API.post('/student-portal/profile/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile((p) => ({ ...p, profilePhoto: data.profilePhoto }));
      setPhotoPreview(null);
      toast.success('Profile photo updated');
    } catch (err) {
      setPhotoPreview(null);
      toast.error(err.response?.data?.message || 'Upload failed');
    }
    setPhotoUploading(false);
  };

  /* ── Section editing ── */
  const openEdit = (section) => {
    setForm({
      name:             profile.name || '',
      phone:            profile.phone || '',
      dateOfBirth:      profile.dateOfBirth || '',
      gender:           profile.gender || '',
      address:          profile.address || '',
      guardianName:     profile.guardianName || '',
      guardianPhone:    profile.guardianPhone || '',
      guardianRelation: profile.guardianRelation || '',
    });
    setEditSection(section);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await API.put('/student-portal/profile', form);
      setProfile((p) => ({ ...p, ...data }));
      setEditSection(null);
      toast.success('Profile updated successfully');
    } catch { toast.error('Failed to update profile'); }
    setSaving(false);
  };

  if (loading) return <div className="loading">Loading profile</div>;
  if (!profile) return <div className="empty-state"><p>Failed to load profile</p></div>;

  const initials = profile.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';
  const photoSrc = photoPreview || (profile.profilePhoto ? `${BASE_URL}${profile.profilePhoto}` : null);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Student Profile</h1>
          <p>View and manage your academic and personal information</p>
        </div>
      </div>

      {/* ── Profile Header Card ── */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={s.profileHeader}>

          {/* Photo section */}
          <div style={s.avatarWrap}>
            <div style={s.photoContainer}>
              {photoSrc ? (
                <img src={photoSrc} alt="Profile" style={s.photoImg} />
              ) : (
                <div style={s.avatarFallback}>{initials}</div>
              )}
              {/* Upload overlay */}
              <button
                style={s.photoOverlay}
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                disabled={photoUploading}
              >
                {photoUploading ? <SpinnerIcon /> : <CameraIcon />}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={handlePhotoSelect}
              />
            </div>
            <span className={`badge badge-${profile.status === 'active' ? 'success' : 'secondary'}`} style={{ marginTop: 8 }}>
              {profile.status === 'active' ? 'Active' : 'Inactive'}
            </span>
            <p style={s.photoHint}>JPG, PNG or WEBP · Max 2 MB</p>
          </div>

          {/* Meta */}
          <div style={s.profileMeta}>
            <h2 style={s.profileName}>{profile.name}</h2>
            <p style={s.profileSub}>{profile.email}</p>
            <div style={s.profileTags}>
              {profile.registerNumber && <Tag label="Reg. No." value={profile.registerNumber} />}
              {profile.department     && <Tag label="Dept."    value={typeof profile.department === 'object' ? profile.department.name : profile.department} />}
              {profile.program        && <Tag label="Program"  value={profile.program} />}
              {profile.batch          && <Tag label="Batch"    value={profile.batch} />}
            </div>
          </div>

          {/* Stats */}
          <div style={s.profileStats}>
            <StatBox label="Eco Points"  value={profile.points || 0} />
            <StatBox label="Activities"  value={profile.completedActivities?.length || 0} />
            <StatBox label="Semester"    value={profile.semester ? `Sem ${profile.semester}` : '—'} />
          </div>
        </div>
      </div>

      {/* ── Info cards grid ── */}
      <div style={s.grid}>
        {/* Academic */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Academic Information</span>
            <span style={s.readOnly}>Read-only</span>
          </div>
          <InfoGrid rows={[
            ['Department',       typeof profile.department === 'object' ? profile.department?.name : profile.department || '—'],
            ['Program / Course', profile.program       || '—'],
            ['Batch',            profile.batch         || '—'],
            ['Year of Joining',  profile.yearOfJoining || '—'],
            ['Academic Year',    profile.academicYear  || '—'],
            ['Current Semester', profile.semester ? `Semester ${profile.semester}` : '—'],
            ['Register Number',  profile.registerNumber || '—'],
          ]} />
        </div>

        {/* Personal */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Personal Information</span>
            <button className="btn btn-secondary btn-sm" onClick={() => openEdit('personal')}><EditIcon /> Edit</button>
          </div>
          {editSection === 'personal' ? (
            <EditForm
              fields={[
                { key: 'name',        label: 'Full Name',     type: 'text' },
                { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                { key: 'gender',      label: 'Gender',        type: 'select', options: GENDERS },
              ]}
              form={form} setForm={setForm}
              onSave={handleSave} onCancel={() => setEditSection(null)} saving={saving}
            />
          ) : (
            <InfoGrid rows={[
              ['Full Name',     profile.name        || '—'],
              ['Date of Birth', profile.dateOfBirth || '—'],
              ['Gender',        profile.gender      || '—'],
              ['Member Since',  new Date(profile.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })],
            ]} />
          )}
        </div>

        {/* Contact */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Contact Information</span>
            <button className="btn btn-secondary btn-sm" onClick={() => openEdit('contact')}><EditIcon /> Edit</button>
          </div>
          {editSection === 'contact' ? (
            <EditForm
              fields={[
                { key: 'phone',   label: 'Phone Number', type: 'tel' },
                { key: 'address', label: 'Address',      type: 'textarea' },
              ]}
              form={form} setForm={setForm}
              onSave={handleSave} onCancel={() => setEditSection(null)} saving={saving}
            />
          ) : (
            <InfoGrid rows={[
              ['Phone Number', profile.phone   || '—'],
              ['Email',        profile.email],
              ['Address',      profile.address || '—'],
            ]} />
          )}
        </div>

        {/* Guardian */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Guardian / Parent Details</span>
            <button className="btn btn-secondary btn-sm" onClick={() => openEdit('guardian')}><EditIcon /> Edit</button>
          </div>
          {editSection === 'guardian' ? (
            <EditForm
              fields={[
                { key: 'guardianName',     label: 'Guardian Name',  type: 'text' },
                { key: 'guardianPhone',    label: 'Guardian Phone', type: 'tel' },
                { key: 'guardianRelation', label: 'Relation',       type: 'text' },
              ]}
              form={form} setForm={setForm}
              onSave={handleSave} onCancel={() => setEditSection(null)} saving={saving}
            />
          ) : (
            <InfoGrid rows={[
              ['Guardian Name', profile.guardianName     || '—'],
              ['Phone',         profile.guardianPhone    || '—'],
              ['Relation',      profile.guardianRelation || '—'],
            ]} />
          )}
        </div>
      </div>
    </div>
  );
};

/* ── Sub-components ── */
const Tag = ({ label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f1f5f9', borderRadius: 4, padding: '3px 8px', fontSize: '0.75rem' }}>
    <span style={{ color: '#94a3b8', fontWeight: 500 }}>{label}</span>
    <span style={{ color: '#0f172a', fontWeight: 600 }}>{value}</span>
  </div>
);

const StatBox = ({ label, value }) => (
  <div style={{ textAlign: 'center', padding: '12px 20px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', minWidth: 80 }}>
    <p style={{ fontSize: '1.375rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>{value}</p>
    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2, fontWeight: 500 }}>{label}</p>
  </div>
);

const InfoGrid = ({ rows }) => (
  <div style={{ display: 'flex', flexDirection: 'column' }}>
    {rows.map(([label, value]) => (
      <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid #f1f5f9', gap: 12 }}>
        <span style={{ fontSize: '0.8125rem', color: '#64748b', fontWeight: 500, flexShrink: 0, minWidth: 130 }}>{label}</span>
        <span style={{ fontSize: '0.875rem', color: '#0f172a', fontWeight: 500, textAlign: 'right', wordBreak: 'break-word' }}>{value}</span>
      </div>
    ))}
  </div>
);

const EditForm = ({ fields, form, setForm, onSave, onCancel, saving }) => (
  <div>
    {fields.map(({ key, label, type, options }) => (
      <div className="form-group" key={key}>
        <label>{label}</label>
        {type === 'select' ? (
          <select value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
            <option value="">Select {label}</option>
            {options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : type === 'textarea' ? (
          <textarea value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} rows={3} />
        ) : (
          <input type={type} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        )}
      </div>
    ))}
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
      <button className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary btn-sm" onClick={onSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  </div>
);

/* ── Icons ── */
const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const CameraIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

const SpinnerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
      style={{ animation: 'spin 0.8s linear infinite', transformOrigin: 'center' }} />
  </svg>
);

/* ── Styles ── */
const s = {
  profileHeader:  { display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' },
  avatarWrap:     { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 },
  photoContainer: { position: 'relative', width: 88, height: 88 },
  photoImg:       { width: 88, height: 88, borderRadius: 12, objectFit: 'cover', border: '3px solid #e2e8f0', display: 'block' },
  avatarFallback: { width: 88, height: 88, borderRadius: 12, background: '#1e3a5f', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '0.05em', border: '3px solid #e2e8f0' },
  photoOverlay:   { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: '#2563eb', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', padding: 0 },
  photoHint:      { fontSize: '0.6875rem', color: '#94a3b8', textAlign: 'center', marginTop: 2 },
  profileMeta:    { flex: 1, minWidth: 200 },
  profileName:    { fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em' },
  profileSub:     { fontSize: '0.875rem', color: '#64748b', marginTop: 2, marginBottom: 12 },
  profileTags:    { display: 'flex', flexWrap: 'wrap', gap: 6 },
  profileStats:   { display: 'flex', gap: 10, flexWrap: 'wrap', alignSelf: 'center' },
  grid:           { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  readOnly:       { fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 },
};

export default StudentProfile;
