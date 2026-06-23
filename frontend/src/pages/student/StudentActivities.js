import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';

const initialForm = { title: '', description: '', category: 'recycling' };

const StudentActivities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchActivities = async () => {
    setLoading(true);
    try { const { data } = await API.get('/student-portal/activities'); setActivities(data); }
    catch { }
    setLoading(false);
  };

  useEffect(() => { fetchActivities(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/student-portal/activities', form);
      toast.success('Activity submitted! Awaiting admin review.');
      setModal(false);
      setForm(initialForm);
      fetchActivities();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit'); }
    setSubmitting(false);
  };

  const statusBadge = (s) => {
    const map = { approved: 'success', rejected: 'danger', pending: 'warning' };
    return <span className={`badge badge-${map[s]}`}>{s}</span>;
  };

  const aiBadge = (ai) => {
    if (!ai || ai.result === 'unverified') return null;
    return <span className={`badge badge-${ai.result === 'real' ? 'success' : 'danger'}`} style={{ fontSize: '0.7rem' }}>🤖 {ai.result} ({ai.confidence}%)</span>;
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>My Activities</h1><p>Submit and track your eco-activity submissions</p></div>
        <button className="btn" style={{ background: '#1565c0', color: 'white' }} onClick={() => setModal(true)}><FaPlus /> Submit Activity</button>
      </div>

      {/* Summary */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Submitted', value: activities.length, color: '#2196f3' },
          { label: 'Approved', value: activities.filter((a) => a.status === 'approved').length, color: '#4caf50' },
          { label: 'Pending', value: activities.filter((a) => a.status === 'pending').length, color: '#ff9800' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : activities.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: '3rem' }}>🌱</p>
            <p style={{ marginTop: 12, fontWeight: 600 }}>No activities yet</p>
            <p style={{ color: '#718096', marginTop: 4 }}>Submit your first eco-activity to earn points!</p>
            <button className="btn" style={{ background: '#1565c0', color: 'white', marginTop: 16 }} onClick={() => setModal(true)}>Submit Activity</button>
          </div>
        ) : (
          <table>
            <thead><tr><th>Activity</th><th>Category</th><th>AI Check</th><th>Status</th><th>Points</th><th>Date</th></tr></thead>
            <tbody>
              {activities.map((a) => (
                <tr key={a._id}>
                  <td>
                    <p style={{ fontWeight: 600 }}>{a.title}</p>
                    <p style={{ color: '#718096', fontSize: '0.8rem', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.description}</p>
                  </td>
                  <td><span className="badge badge-info">{a.category}</span></td>
                  <td>{aiBadge(a.aiVerification)}</td>
                  <td>{statusBadge(a.status)}</td>
                  <td><span style={{ fontWeight: 700, color: '#4caf50' }}>{a.pointsAwarded > 0 ? `+${a.pointsAwarded}` : '-'}</span></td>
                  <td style={{ color: '#718096', fontSize: '0.85rem' }}>{new Date(a.submittedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submit Eco Activity</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Activity Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Planted 3 trees in my garden" required /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Describe what you did, where, and the impact..." required /></div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {['recycling', 'planting', 'cleanup', 'conservation', 'other'].map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div style={{ background: '#e3f2fd', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: '0.875rem', color: '#1565c0' }}>
                🤖 Your submission will be automatically scanned by our AI verification system.
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn" style={{ background: '#1565c0', color: 'white' }} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Activity'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentActivities;
