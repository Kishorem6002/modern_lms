import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const AdminExams = () => {
  const [exams, setExams] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ department: '', semester: '' });

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.department) params.department = filters.department;
      if (filters.semester) params.semester = filters.semester;
      const [eRes, dRes] = await Promise.all([API.get('/exams', { params }), API.get('/departments')]);
      setExams(eRes.data);
      setDepartments(dRes.data);
    } catch { }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchExams(); }, [fetchExams]);

  const togglePublish = async (exam) => {
    try {
      await API.put(`/exams/${exam._id}`, { isPublished: !exam.isPublished });
      toast.success(exam.isPublished ? 'Unpublished' : 'Published');
      fetchExams();
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this exam?')) return;
    try { await API.delete(`/exams/${id}`); toast.success('Deleted'); fetchExams(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header"><h1>Exams Management</h1><p>All exams across departments</p></div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem' }}>
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <select value={filters.semester} onChange={(e) => setFilters({ ...filters, semester: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem' }}>
          <option value="">All Semesters</option>
          {['1','2','3','4','5','6','7','8'].map((s) => <option key={s} value={s}>Sem {s}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Title</th><th>Course</th><th>Faculty</th><th>Type</th><th>Date</th><th>Results</th><th>Published</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {exams.map((e) => (
                  <tr key={e._id}>
                    <td style={{ fontWeight: 600 }}>{e.title}</td>
                    <td>{e.course?.title || '—'}</td>
                    <td>{e.createdBy?.name || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{e.examType}</td>
                    <td>{e.examDate?.split('T')[0]}</td>
                    <td>{e.results?.length || 0} students</td>
                    <td>
                      <span className={`badge badge-${e.isPublished ? 'success' : 'warning'}`}>{e.isPublished ? 'Published' : 'Draft'}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => togglePublish(e)} className="btn btn-secondary btn-sm">{e.isPublished ? 'Unpublish' : 'Publish'}</button>
                        <button onClick={() => handleDelete(e._id)} className="btn btn-sm" style={{ background: '#fee2e2', color: '#dc2626' }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {exams.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: '#718096', padding: 20 }}>No exams found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminExams;
