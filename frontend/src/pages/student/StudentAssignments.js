import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitModal, setSubmitModal] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState([]);
  const [studentId, setStudentId] = useState(null);

  const fetchAssignments = async () => {
    try {
      const { data } = await API.get('/assignments');
      setAssignments(data);
      const profile = await API.get('/student-portal/profile');
      setStudentId(profile.data._id);
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to load assignments'); 
    }
    setLoading(false);
  };

  useEffect(() => { fetchAssignments(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0 && !remarks) return toast.warning('Please provide files or remarks');
    
    setSubmitting(true);
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));
    formData.append('remarks', remarks);

    try {
      await API.post(`/assignments/${submitModal._id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Assignment submitted!');
      setSubmitModal(null);
      setRemarks('');
      setFiles([]);
      fetchAssignments();
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to submit'); 
    }
    setSubmitting(false);
  };

  const isOverdue = (deadline) => new Date(deadline) < new Date();

  if (loading) return <div className="loading">Loading...</div>;



  return (
    <div>
      <div className="page-header"><h1>Assignments</h1><p>View and submit your course assignments</p></div>

      <div className="stats-grid">
        {[
          { label: 'Total', value: assignments.length, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Pending', value: assignments.filter(a => !a.submissions?.find(s => s.student === studentId || s.student?._id === studentId)).length, color: '#d97706', bg: '#fffbeb' },
          { label: 'Graded', value: assignments.filter(a => a.submissions?.find(s => (s.student === studentId || s.student?._id === studentId) && s.status === 'graded')).length, color: '#059669', bg: '#f0fdf4' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ background: s.bg }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {assignments.length === 0 && <div className="empty-state"><p>No assignments yet</p></div>}
        {assignments.map((a) => {
          const overdue = isOverdue(a.deadline);
          const submission = a.submissions?.find(s => s.student === studentId || s.student?._id === studentId);
          return (
            <div key={a._id} className="card" style={{ borderLeft: `4px solid ${submission?.status === 'graded' ? '#10b981' : overdue ? '#dc2626' : '#2563eb'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 4 }}>{a.title}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: '#64748b', marginBottom: 10 }}>
                    <span>📚 {a.course?.title || 'Course'}</span>
                    <span>📅 Deadline: {a.deadline?.split('T')[0]}</span>
                    <span>📊 {a.maxMarks} Points</span>
                  </div>
                  
                  {/* Rubrics Preview */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    {a.rubrics?.map((r, i) => (
                      <span key={i} style={{ fontSize: '0.7rem', padding: '2px 8px', background: '#f1f5f9', borderRadius: 4, color: '#475569' }}>
                        {r.criterion} ({r.maxMarks})
                      </span>
                    ))}
                  </div>

                  {submission && (
                    <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, marginTop: 10 }}>
                      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: 6 }}>Submission Status</p>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <span className={`badge ${submission.status === 'graded' ? 'badge-success' : 'badge-primary'}`}>{submission.status}</span>
                        {submission.status === 'graded' && <p style={{ fontWeight: 700, color: '#10b981' }}>Score: {submission.marksObtained} / {a.maxMarks}</p>}
                      </div>
                      {submission.facultyRemarks && <p style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: 8, borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>💬 Faculty Feedback: {submission.facultyRemarks}</p>}
                      {submission.rubricScores?.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, marginTop: 10 }}>
                          {submission.rubricScores.map((rs, i) => (
                            <div key={i} style={{ fontSize: '0.7rem', color: '#64748b' }}>• {rs.criterion}: <b>{rs.score}</b></div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <span className={`badge ${overdue ? 'badge-danger' : 'badge-success'}`}>{overdue ? 'Overdue' : 'Active'}</span>
                  {(!submission || submission.status !== 'graded') && (
                    <button onClick={() => setSubmitModal(a)} className="btn btn-primary btn-sm">{submission ? 'Resubmit' : 'Submit'}</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {submitModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h2>Submit: {submitModal.title}</h2>
              <button className="modal-close" onClick={() => setSubmitModal(null)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Upload Files (Max 5)</label>
                <input type="file" multiple onChange={e => setFiles(Array.from(e.target.files))} />
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>Allowed: {submitModal.allowedFileTypes?.join(', ')}</p>
              </div>
              <div className="form-group">
                <label>Remarks</label>
                <textarea rows="3" value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add any notes for the faculty..." />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSubmitModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Upload Submission'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAssignments;
