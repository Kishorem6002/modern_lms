import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const INITIAL_FORM = { 
  title: '', course: '', semester: '', deadline: '', maxMarks: 100, 
  examType: 'internal', weightage: 0, description: '', instructions: '',
  status: 'published'
};

const FacultyExams = () => {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [resultsModal, setResultsModal] = useState(null);
  const [students, setStudents] = useState([]);
  const [results, setResults] = useState([]);

  const fetchData = async () => {
    try {
      const [eRes, cRes] = await Promise.all([
        API.get('/exams'), 
        API.get('/courses')
      ]);
      setExams(eRes.data);
      setCourses(cRes.data);
    } catch { toast.error('Failed to load system data'); }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post('/exams', form);
      toast.success('Exam scheduled & students notified');
      setModal(false);
      setForm(INITIAL_FORM);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create exam');
    }
    setSaving(false);
  };

  const openResults = async (exam) => {
    try {
      const sRes = await API.get('/faculty/my-students');
      setStudents(sRes.data);
      setResults(sRes.data.map((s) => {
        const sid = s._id.toString();
        const existing = exam.results?.find((r) => (r.student?._id || r.student) === sid);
        return { student: s._id, marksObtained: existing?.marksObtained ?? '', grade: existing?.grade || '' };
      }));
      setResultsModal(exam);
    } catch { toast.error('Failed to load students'); }
  };

  const saveResults = async () => {
    setSaving(true);
    try {
      await API.put(`/exams/${resultsModal._id}/results`, { results, publish: true });
      toast.success('Results published & students notified');
      setResultsModal(null);
      fetchData();
    } catch { toast.error('Failed to save results'); }
    setSaving(false);
  };

  if (loading) return <div className="loading">Initializing Exam Suite...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><h1>Exam Management</h1><p>Schedule assessments and manage results</p></div>
        <button onClick={() => setModal(true)} className="btn btn-primary">+ New Assessment</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Title & Course</th><th>Type</th><th>Date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{e.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{e.course?.title || 'General'}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{e.examType}</td>
                  <td>{e.deadline?.split('T')[0]}</td>
                  <td><span className={`badge ${e.status === 'published' ? 'badge-success' : 'badge-warning'}`}>{e.status.toUpperCase()}</span></td>
                  <td><button onClick={() => openResults(e)} className="btn btn-secondary btn-sm">Enter Grades</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header"><h2>New Assessment</h2><button className="modal-close" onClick={() => setModal(false)}>×</button></div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group"><label>Title</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
              <div className="form-group">
                <label>Course</label>
                <select required value={form.course} onChange={e => setForm({...form, course: e.target.value})}>
                  <option value="">Select Course</option>
                  {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Deadline</label><input type="date" required value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} /></div>
                <div className="form-group"><label>Max Marks</label><input type="number" required value={form.maxMarks} onChange={e => setForm({...form, maxMarks: e.target.value})} /></div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>Schedule & Notify</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resultsModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 700 }}>
            <div className="modal-header"><h2>Results: {resultsModal.title}</h2><button className="modal-close" onClick={() => setResultsModal(null)}>×</button></div>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              <table>
                <thead><tr><th>Student</th><th>Marks (/{resultsModal.maxMarks})</th><th>Grade</th></tr></thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s._id}>
                      <td>{s.name}<br/><small>{s.registerNumber}</small></td>
                      <td><input type="number" value={results[i]?.marksObtained} onChange={e => { const nr = [...results]; nr[i].marksObtained = e.target.value; setResults(nr); }} style={{ width: 60 }} /></td>
                      <td><select value={results[i]?.grade} onChange={e => { const nr = [...results]; nr[i].grade = e.target.value; setResults(nr); }}>
                        <option value="">—</option>
                        {['O', 'A+', 'A', 'B+', 'B', 'F'].map(g => <option key={g} value={g}>{g}</option>)}
                      </select></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-secondary" onClick={() => setResultsModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveResults} disabled={saving}>Publish Results</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyExams;
