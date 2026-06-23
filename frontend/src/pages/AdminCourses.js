// ═══════════════════════════════════════════════════════════
// ADMIN COURSE MANAGEMENT - ERP LEVEL
// Features: Create Courses, Assign Faculty, Manage Enrollments
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const blank = { title: '', code: '', department: '', program: '', semester: '', credits: 3, faculty: '', description: '' };

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ department: '', faculty: '', search: '' });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.department) params.department = filters.department;
      if (filters.faculty) params.faculty = filters.faculty;

      const [cRes, dRes, fRes] = await Promise.all([
        API.get('/courses', { params }),
        API.get('/departments'),
        API.get('/faculty'),
      ]);

      let filteredCourses = cRes.data;
      if (filters.search) {
        filteredCourses = filteredCourses.filter((c) =>
          c.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          c.code.toLowerCase().includes(filters.search.toLowerCase())
        );
      }

      setCourses(filteredCourses);
      setDepartments(dRes.data);
      setFacultyList(fRes.data);
    } catch { }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm(blank); setEditId(null); setModal(true); };
  const openEdit = (c) => {
    setForm({
      title: c.title,
      code: c.code,
      department: c.department?._id || c.department || '',
      program: c.program || '',
      semester: c.semester || '',
      credits: c.credits || 3,
      faculty: c.faculty?._id || c.faculty || '',
      description: c.description || '',
    });
    setEditId(c._id);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await API.put(`/courses/${editId}`, form);
        toast.success('Course updated');
      } else {
        await API.post('/courses', form);
        toast.success('Course created');
      }
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await API.delete(`/courses/${id}`);
      toast.success('Deleted');
      fetchData();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Course Management</h1>
          <p>Manage courses and assign faculty</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Create Course</button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by title or code..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            style={{ flex: 1, minWidth: 200, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}
          />
          <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select value={filters.faculty} onChange={(e) => setFilters({ ...filters, faculty: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Faculty</option>
            {facultyList.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
          </select>
        </div>
      </div>

      {/* Courses Table */}
      <div className="card">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Code', 'Title', 'Department', 'Faculty', 'Semester', 'Credits', 'Enrolled', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{c.code}</td>
                    <td style={{ fontWeight: 500 }}>{c.title}</td>
                    <td>{c.department?.name || '—'}</td>
                    <td>
                      {c.faculty ? (
                        <span style={{ color: 'var(--accent)', fontWeight: 500 }}>{c.faculty.name}</span>
                      ) : (
                        <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>Not Assigned</span>
                      )}
                    </td>
                    <td>Sem {c.semester || '—'}</td>
                    <td>{c.credits}</td>
                    <td>{c.enrolledStudents?.length || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-primary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {courses.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No courses found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Course' : 'Create Course'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Course Code *</label>
                  <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CS101" required />
                </div>
                <div className="form-group">
                  <label>Credits</label>
                  <input type="number" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Course Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Introduction to Programming" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Course description..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Department *</label>
                  <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required>
                    <option value="">Select department</option>
                    {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Assign Faculty</label>
                  <select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })}>
                    <option value="">-- Not Assigned --</option>
                    {facultyList.map((f) => <option key={f._id} value={f._id}>{f.name} ({f.designation || 'Faculty'})</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Program</label>
                  <input value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} placeholder="e.g. B.Tech CSE" />
                </div>
                <div className="form-group">
                  <label>Semester</label>
                  <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                    <option value="">Select semester</option>
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
