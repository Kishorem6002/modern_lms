// ═══════════════════════════════════════════════════════════
// FACULTY ASSIGNMENTS - ERP LEVEL (UPGRADED)
// Features: Course Dropdown, Standardized Fields, Notifications
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const blank = { title: '', description: '', course: '', deadline: '', maxMarks: 100, rubrics: [{ criterion: 'Quality of Content', maxMarks: 50 }, { criterion: 'Formatting & Presentation', maxMarks: 50 }], allowedFileTypes: '.pdf,.doc,.docx' };

const FacultyAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const fetchData = async () => {
    try {
      const [aRes, cRes] = await Promise.all([
        API.get('/assignments'),
        API.get('/courses')
      ]);
      setAssignments(aRes.data);
      setCourses(cRes.data);
    } catch (err) { 
      toast.error('Failed to fetch system data');
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { 
        ...form, 
        allowedFileTypes: form.allowedFileTypes.split(',').map(t => t.trim().startsWith('.') ? t.trim() : '.' + t.trim()) 
      };
      await API.post('/assignments', payload);
      toast.success('Assignment created & students notified');
      setModal(false);
      setForm(blank);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const gradeSubmission = async (assignmentId, studentId, marksObtained, facultyRemarks, rubricScores) => {
    try {
      await API.put(`/assignments/${assignmentId}/grade/${studentId}`, { marksObtained, facultyRemarks, rubricScores });
      toast.success('Graded & student notified');
      openView({ _id: assignmentId });
    } catch (err) { 
      toast.error('Failed to grade'); 
    }
  };

  const openView = async (a) => {
    try {
      const { data } = await API.get(`/assignments/${a._id}`);
      setViewModal(data);
    } catch { toast.error('Failed to load submissions'); }
  };

  const filteredAssignments = assignments.filter((a) => {
    if (activeTab === 'active') return new Date(a.deadline) >= new Date();
    if (activeTab === 'overdue') return new Date(a.deadline) < new Date();
    return true;
  });

  if (loading) return <div className="loading">Initializing Assignment Suite...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Assignments</h1>
          <p>Create and manage course assignments</p>
        </div>
        <button onClick={() => setModal(true)} className="btn btn-primary">+ Create Assignment</button>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="tabs" style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
          {['all', 'active', 'overdue'].map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)} style={{ padding: '8px 16px', textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Title</th><th>Course</th><th>Deadline</th><th>Graded</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filteredAssignments.map((a) => (
                <tr key={a._id}>
                  <td style={{ fontWeight: 600 }}>{a.title}</td>
                  <td>{a.course?.title || 'General'}</td>
                  <td>{a.deadline?.split('T')[0]}</td>
                  <td>{a.submissions?.filter(s => s.status === 'graded').length}/{a.submissions?.length}</td>
                  <td><span className={`badge ${new Date(a.deadline) < new Date() ? 'badge-danger' : 'badge-success'}`}>{new Date(a.deadline) < new Date() ? 'Overdue' : 'Active'}</span></td>
                  <td>
                    <button onClick={() => openView(a)} className="btn btn-primary btn-sm">View Submissions</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2>New Assignment</h2>
              <button className="modal-close" onClick={() => setModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group"><label>Title</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Course</label>
                  <select required value={form.course} onChange={e => setForm({...form, course: e.target.value})}>
                    <option value="">Select Course</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Deadline</label><input type="date" required value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} /></div>
              </div>
              <div className="form-group"><label>Allowed File Types</label><input value={form.allowedFileTypes} onChange={e => setForm({...form, allowedFileTypes: e.target.value})} /></div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Create & Notify'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 900 }}>
            <div className="modal-header">
              <h2>Submissions: {viewModal.title}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>&times;</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Student</th><th>Status</th><th>Files</th><th>Grading</th></tr>
                </thead>
                <tbody>
                  {viewModal.submissions.map((sub) => (
                    <SubmissionRow key={sub._id} sub={sub} rubrics={viewModal.rubrics} assignmentId={viewModal._id} onGrade={gradeSubmission} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SubmissionRow = ({ sub, rubrics, assignmentId, onGrade }) => {
  const [scores, setScores] = useState(rubrics.map(r => {
    const existing = sub.rubricScores?.find(rs => rs.criterion === r.criterion);
    return { criterion: r.criterion, score: existing?.score || 0, max: r.maxMarks };
  }));
  const [feedback, setFeedback] = useState(sub.facultyRemarks || '');
  const total = scores.reduce((sum, s) => sum + s.score, 0);

  return (
    <tr>
      <td>{sub.student?.name}<br/><small>{sub.student?.registerNumber}</small></td>
      <td><span className={`badge ${sub.status === 'late' ? 'badge-danger' : 'badge-success'}`}>{sub.status}</span></td>
      <td>
        {sub.files?.map((f, idx) => (
          <a key={idx} href={`http://localhost:5000${f.url}`} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: '0.75rem' }}>📎 {f.name}</a>
        ))}
      </td>
      <td>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {scores.map((s, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, fontSize: '0.75rem' }}>
              <span style={{ flex: 1 }}>{s.criterion}</span>
              <input type="number" max={s.max} value={s.score} onChange={e => { const ns = [...scores]; ns[idx].score = parseInt(e.target.value); setScores(ns); }} style={{ width: 40 }} />
            </div>
          ))}
          <textarea value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Feedback..." style={{ fontSize: '0.75rem' }} />
          <button onClick={() => onGrade(assignmentId, sub.student?._id, total, feedback, scores)} className="btn btn-primary btn-sm">Grade: {total}</button>
        </div>
      </td>
    </tr>
  );
};

export default FacultyAssignments;
