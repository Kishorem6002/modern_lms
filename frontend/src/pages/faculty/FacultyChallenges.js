import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const FacultyChallenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);

  const fetchChallenges = async () => {
    try {
      const { data } = await API.get('/challenges');
      setChallenges(data);
    } catch { toast.error('Failed to load challenges'); }
    setLoading(false);
  };

  useEffect(() => { fetchChallenges(); }, []);

  const handleVerify = async (challengeId, studentId, status, points) => {
    try {
      await API.put(`/challenges/${challengeId}/verify/${studentId}`, { status, pointsAwarded: points || 0 });
      toast.success('Submission verified');
      fetchChallenges();
      if (viewModal) {
        const { data } = await API.get(`/challenges/${challengeId}`);
        setViewModal(data);
      }
    } catch { toast.error('Failed to verify'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  const stats = {
    total: challenges.length,
    active: challenges.filter((c) => c.isActive).length,
    submissions: challenges.reduce((sum, c) => sum + (c.submissions?.length || 0), 0),
    pending: challenges.reduce((sum, c) => sum + (c.submissions?.filter((s) => s.status === 'pending').length || 0), 0),
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Coding Challenges</h1><p>Manage and verify student submissions</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Total Challenges', value: stats.total, color: '#2563eb' },
          { label: 'Active', value: stats.active, color: '#059669' },
          { label: 'Total Submissions', value: stats.submissions, color: '#7c3aed' },
          { label: 'Pending Verification', value: stats.pending, color: '#d97706' },
        ].map((s) => (
          <div key={s.label} className="card" style={{ padding: 16, borderTop: `3px solid ${s.color}` }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: '1.75rem', fontWeight: 700, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Title</th><th>Platform</th><th>Difficulty</th><th>Points</th><th>Submissions</th><th>Pending</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {challenges.map((c) => {
                const pending = c.submissions?.filter((s) => s.status === 'pending').length || 0;
                return (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 500 }}>{c.title}</td>
                    <td><span className="badge" style={{ textTransform: 'capitalize' }}>{c.platform}</span></td>
                    <td><span className={`badge badge-${c.difficulty === 'easy' ? 'success' : c.difficulty === 'hard' ? 'danger' : 'warning'}`}>{c.difficulty}</span></td>
                    <td>{c.points}</td>
                    <td>{c.submissions?.length || 0}</td>
                    <td>{pending > 0 ? <span className="badge badge-warning">{pending}</span> : '—'}</td>
                    <td><button onClick={() => setViewModal(c)} className="btn btn-primary btn-sm">View</button></td>
                  </tr>
                );
              })}
              {challenges.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No challenges found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" style={{ maxWidth: 900 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submissions: {viewModal.title}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            
            <div style={{ marginBottom: 16, padding: 12, background: '#f8fafc', borderRadius: 6 }}>
              <p style={{ fontSize: '0.875rem', marginBottom: 4 }}><strong>Platform:</strong> {viewModal.platform}</p>
              <p style={{ fontSize: '0.875rem', marginBottom: 4 }}><strong>Difficulty:</strong> {viewModal.difficulty}</p>
              {viewModal.platformUrl && <p style={{ fontSize: '0.875rem' }}><strong>URL:</strong> <a href={viewModal.platformUrl} target="_blank" rel="noopener noreferrer">{viewModal.platformUrl}</a></p>}
            </div>

            {viewModal.submissions?.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No submissions yet</p>
            ) : (
              <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                <table>
                  <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)' }}>
                    <tr><th>Student</th><th>Submitted</th><th>Status</th><th>Points</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {viewModal.submissions.map((sub) => (
                      <SubmissionRow key={sub._id} sub={sub} challengeId={viewModal._id} maxPoints={viewModal.points} onVerify={handleVerify} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SubmissionRow = ({ sub, challengeId, maxPoints, onVerify }) => {
  const [points, setPoints] = useState(sub.pointsAwarded || maxPoints);
  const submittedDate = sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : '—';
  
  return (
    <tr>
      <td style={{ fontSize: '0.875rem' }}>
        {sub.student?.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({sub.student?.registerNumber})</span>
      </td>
      <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{submittedDate}</td>
      <td>
        <span className={`badge ${sub.status === 'accepted' ? 'badge-success' : sub.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
          {sub.status}
        </span>
      </td>
      <td>
        <input 
          type="number" 
          min="0" 
          max={maxPoints} 
          value={points} 
          onChange={(e) => setPoints(e.target.value)} 
          style={{ width: 70, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4 }} 
          disabled={sub.status !== 'pending'}
        />
      </td>
      <td>
        {sub.status === 'pending' ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => onVerify(challengeId, sub.student?._id, 'accepted', points)} className="btn btn-success btn-sm">Accept</button>
            <button onClick={() => onVerify(challengeId, sub.student?._id, 'wrong-answer', 0)} className="btn btn-danger btn-sm">Reject</button>
          </div>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified</span>
        )}
      </td>
    </tr>
  );
};

export default FacultyChallenges;
