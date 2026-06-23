import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaTrash } from 'react-icons/fa';

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/feedback', { params: { status: statusFilter } });
      setFeedbacks(data);
    } catch { }
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => { fetchFeedbacks(); }, [fetchFeedbacks]);

  const handleReply = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/feedback/${selected._id}/reply`, { adminReply: reply });
      toast.success('Reply sent!');
      setSelected(null);
      setReply('');
      fetchFeedbacks();
    } catch { toast.error('Failed to send reply'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feedback?')) return;
    try { await API.delete(`/feedback/${id}`); toast.success('Deleted'); fetchFeedbacks(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header"><h1>Feedback Management</h1><p>View and respond to student feedback</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total', value: feedbacks.length, color: '#2196f3' },
          { label: 'Pending', value: feedbacks.filter((f) => f.status === 'pending').length, color: '#ff9800' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="search-bar">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 160 }}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="responded">Responded</option>
          </select>
        </div>

        {loading ? <div className="loading">Loading...</div> : (
          <table>
            <thead><tr><th>Student</th><th>Category</th><th>Message</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {feedbacks.map((f) => (
                <tr key={f._id}>
                  <td><p style={{ fontWeight: 600 }}>{f.student?.name}</p><p style={{ color: '#718096', fontSize: '0.8rem' }}>{f.student?.email}</p></td>
                  <td><span className="badge badge-info">{f.category}</span></td>
                  <td style={{ maxWidth: 220 }}><p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.875rem' }}>{f.message}</p></td>
                  <td><span className={`badge badge-${f.status === 'responded' ? 'success' : 'warning'}`}>{f.status}</span></td>
                  <td style={{ color: '#718096', fontSize: '0.85rem' }}>{new Date(f.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => { setSelected(f); setReply(f.adminReply || ''); }}>Reply</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f._id)}><FaTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Reply to Feedback</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div style={{ background: '#f7fafc', padding: 14, borderRadius: 8, marginBottom: 16 }}>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 4 }}>From: {selected.student?.name}</p>
              <p style={{ color: '#4a5568' }}>{selected.message}</p>
            </div>
            <form onSubmit={handleReply}>
              <div className="form-group">
                <label>Your Reply</label>
                <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={4} required />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Send Reply</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFeedback;
