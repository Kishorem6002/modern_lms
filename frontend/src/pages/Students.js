import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const DEPARTMENTS = ['CSE', 'ECE', 'Mechanical', 'Civil', 'Chemical', 'EEE', 'IT', 'B.Sc IT', 'Management', 'Other'];
const PROGRAMS    = ['B.Tech', 'B.Sc', 'B.Com', 'BCA', 'MBA', 'MCA', 'M.Tech', 'M.Sc', 'Ph.D', 'Other'];
const YEARS       = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const SEMESTERS   = ['1', '2', '3', '4', '5', '6', '7', '8'];

const initialForm = {
  name: '', email: '', password: '',
  registerNumber: '', department: '', program: '', batch: '',
  yearOfJoining: '', academicYear: '', semester: '',
  phone: '', gender: '', status: 'active',
};

const Students = () => {
  const [students, setStudents]     = useState([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);
  const [search, setSearch]         = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatus]   = useState('');
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(false);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState(initialForm);
  const [viewStudent, setView]      = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await API.get('/students', { params });
      setStudents(data.students);
      setTotal(data.total);
      setPages(data.pages);
    } catch { }
    setLoading(false);
  }, [search, statusFilter, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const filtered = deptFilter ? students.filter((s) => {
    const dept = typeof s.department === 'object' ? s.department?.name : s.department;
    return dept === deptFilter;
  }) : students;

  const openAdd  = () => { setForm(initialForm); setEditId(null); setModal(true); };
  const openEdit = (s) => {
    setForm({ name: s.name, email: s.email, password: '', registerNumber: s.registerNumber || '', department: s.department || '', program: s.program || '', batch: s.batch || '', yearOfJoining: s.yearOfJoining || '', academicYear: s.academicYear || '', semester: s.semester || '', phone: s.phone || '', gender: s.gender || '', status: s.status });
    setEditId(s._id); setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (editId && !payload.password) delete payload.password;
      if (editId) { await API.put(`/students/${editId}`, payload); toast.success('Student record updated'); }
      else        { await API.post('/students', payload);          toast.success('Student added successfully'); }
      setModal(false); fetchStudents();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this student record?')) return;
    try { await API.delete(`/students/${id}`); toast.success('Record deleted'); fetchStudents(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleView = async (id) => {
    try { const { data } = await API.get(`/students/${id}`); setView(data); }
    catch { }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Student Management</h1>
          <p>{total} enrolled students</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <PlusIcon /> Add Student
        </button>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="search-bar">
          <div className="search-input-wrap">
            <SearchIcon />
            <input placeholder="Search by name or email" value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} style={{ width: 160 }}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ width: 130 }}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? <div className="loading">Loading students</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Reg. Number</th>
                  <th>Department</th>
                  <th>Program</th>
                  <th>Batch</th>
                  <th>Semester</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No students found</td></tr>
                )}
                {filtered.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem', borderRadius: 6 }}>
                          {s.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</p>
                          <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.875rem', fontFamily: 'monospace', color: '#475569' }}>{s.registerNumber || '—'}</td>
                    <td><span className="badge badge-primary">{s.department || '—'}</span></td>
                    <td style={{ fontSize: '0.875rem' }}>{s.program || '—'}</td>
                    <td style={{ fontSize: '0.875rem', color: '#475569' }}>{s.batch || '—'}</td>
                    <td style={{ fontSize: '0.875rem' }}>{s.semester ? `Sem ${s.semester}` : '—'}</td>
                    <td><span className={`badge badge-${s.status === 'active' ? 'success' : 'secondary'}`}>{s.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleView(s._id)} title="View"><EyeIcon /></button>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)} title="Edit"><EditIcon /></button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(s._id)} title="Delete" style={{ color: '#dc2626' }}><TrashIcon /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1}>← Prev</button>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i + 1} className={page === i + 1 ? 'active' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>
          ))}
          <button onClick={() => setPage((p) => p + 1)} disabled={page === pages}>Next →</button>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Student Record' : 'Add New Student'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <p style={sectionLabel}>Identity</p>
              <div style={grid2}>
                <div className="form-group"><label>Full Name *</label><input value={form.name} onChange={(e) => set('name', e.target.value)} required /></div>
                <div className="form-group"><label>Email Address *</label><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required /></div>
                <div className="form-group"><label>Register Number</label><input value={form.registerNumber} onChange={(e) => set('registerNumber', e.target.value)} placeholder="e.g. CS2023001" /></div>
                <div className="form-group"><label>Phone</label><input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
              </div>

              <p style={sectionLabel}>Academic Details</p>
              <div style={grid2}>
                <div className="form-group"><label>Department</label>
                  <select value={form.department} onChange={(e) => set('department', e.target.value)}>
                    <option value="">Select</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Program</label>
                  <select value={form.program} onChange={(e) => set('program', e.target.value)}>
                    <option value="">Select</option>
                    {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Batch</label><input value={form.batch} onChange={(e) => set('batch', e.target.value)} placeholder="e.g. 2023-2027" /></div>
                <div className="form-group"><label>Year of Joining</label><input value={form.yearOfJoining} onChange={(e) => set('yearOfJoining', e.target.value)} placeholder="e.g. 2023" /></div>
                <div className="form-group"><label>Academic Year</label>
                  <select value={form.academicYear} onChange={(e) => set('academicYear', e.target.value)}>
                    <option value="">Select</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Semester</label>
                  <select value={form.semester} onChange={(e) => set('semester', e.target.value)}>
                    <option value="">Select</option>
                    {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>

              <p style={sectionLabel}>Account</p>
              <div style={grid2}>
                <div className="form-group">
                  <label>{editId ? 'New Password (leave blank to keep)' : 'Password *'}</label>
                  <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} required={!editId} />
                </div>
                <div className="form-group"><label>Status</label>
                  <select value={form.status} onChange={(e) => set('status', e.target.value)}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update Record' : 'Add Student'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewStudent && (
        <div className="modal-overlay" onClick={() => setView(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Student Record</h2>
              <button className="modal-close" onClick={() => setView(null)}>×</button>
            </div>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 56, height: 56, borderRadius: 10, background: '#1e3a5f', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700 }}>
                {viewStudent.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>{viewStudent.name}</p>
                <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{viewStudent.email}</p>
                <span className={`badge badge-${viewStudent.status === 'active' ? 'success' : 'secondary'}`} style={{ marginTop: 4 }}>{viewStudent.status}</span>
              </div>
            </div>
            {/* Details grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
              {[
                ['Register No.', viewStudent.registerNumber],
                ['Department',   viewStudent.department],
                ['Program',      viewStudent.program],
                ['Batch',        viewStudent.batch],
                ['Academic Year',viewStudent.academicYear],
                ['Semester',     viewStudent.semester ? `Semester ${viewStudent.semester}` : null],
                ['Phone',        viewStudent.phone],
                ['Gender',       viewStudent.gender],
                ['Eco Points',   viewStudent.points],
                ['Activities',   viewStudent.completedActivities?.length ?? 0],
                ['Joined',       new Date(viewStudent.createdAt).toLocaleDateString('en-IN')],
              ].map(([k, v]) => (
                <div key={k} style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 6, border: '1px solid #f1f5f9' }}>
                  <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: 2 }}>{v || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Inline styles ── */
const sectionLabel = { fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#94a3b8', margin: '16px 0 8px', paddingTop: 12, borderTop: '1px solid #f1f5f9' };
const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' };

/* ── Icons ── */
function PlusIcon()   { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function SearchIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>; }
function EyeIcon()    { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>; }
function EditIcon()   { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>; }
function TrashIcon()  { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>; }

export default Students;
