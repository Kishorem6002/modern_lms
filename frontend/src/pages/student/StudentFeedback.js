import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { FaPlus, FaCommentDots } from 'react-icons/fa';
import { toast } from 'react-toastify';

const initialForm = { message: '', category: 'academic' };

const StudentFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/feedback/my');
      setFeedbacks(data);
    } catch { toast.error('Failed to load feedback'); }
    setLoading(false);
  };

  useEffect(() => { fetchFeedbacks(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/feedback', form);
      toast.success('Feedback submitted!');
      setModal(false);
      setForm(initialForm);
      fetchFeedbacks();
    } catch { toast.error('Failed to submit'); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>My Feedback</h1><p>Submit feedback and track responses</p></div>
        <button className="btn" style={{ background: '#1565c0', color: 'white' }} onClick={() => setModal(true)}><FaPlus /> Submit Feedback</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Submitted', value: feedbacks.length, color: '#2196f3' },
          { label: 'Responded', value: feedbacks.filter((f) => f.status === 'responded').length, color: '#4caf50' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {feedbacks.length === 0 && (
            <div className="empty-state">
              <FaCommentDots style={{ fontSize: '3rem', color: '#cbd5e0' }} />
              <p style={{ marginTop: 12 }}>No feedback submitted yet</p>
            </div>
          )}
          {feedbacks.map((f) => (
            <div key={f._id} className="card" style={{ borderLeft: `4px solid ${f.status === 'responded' ? '#4caf50' : '#ff9800'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="badge badge-info">{f.category}</span>
                <span className={`badge badge-${f.status === 'responded' ? 'success' : 'warning'}`}>{f.status}</span>
              </div>
              <p style={{ color: '#4a5568', marginBottom: 12 }}>{f.message}</p>
              {f.status === 'responded' && (
                <div style={{ background: '#e8f5e9', padding: 12, borderRadius: 8, marginTop: 12 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#2e7d32', marginBottom: 4 }}>Admin Reply:</p>
                  <p style={{ color: '#4a5568', fontSize: '0.875rem' }}>{f.adminReply}</p>
                  <p style={{ color: '#81c784', fontSize: '0.75rem', marginTop: 6 }}>{new Date(f.repliedAt).toLocaleString()}</p>
                </div>
              )}
              <p style={{ color: '#a0aec0', fontSize: '0.8rem', marginTop: 8 }}>Submitted: {new Date(f.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submit Feedback</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {['academic', 'technical', 'facility', 'other'].map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5} placeholder="Share your feedback..." required />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn" style={{ background: '#1565c0', color: 'white' }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentFeedback;
