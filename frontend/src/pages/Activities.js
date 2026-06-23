import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { FaCheck, FaTimes, FaRobot } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Activities = () => {
  const [activities, setActivities] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/activities', { params: { status: statusFilter, category: categoryFilter, page, limit: 10 } });
      setActivities(data.activities);
      setTotal(data.total);
      setPages(data.pages);
    } catch { }
    setLoading(false);
  }, [statusFilter, categoryFilter, page]);

  useEffect(() => { fetchActivities(); }, [fetchActivities]);

  const handleStatus = async (id, status, points = 50) => {
    try {
      await API.put(`/activities/${id}/status`, { status, pointsAwarded: status === 'approved' ? points : 0 });
      toast.success(`Activity ${status}`);
      fetchActivities();
      setSelected(null);
    } catch { toast.error('Failed to update status'); }
  };

  const handleAIOverride = async (id, result) => {
    try {
      await API.put(`/activities/${id}/ai-override`, { result });
      toast.success('AI result overridden');
      fetchActivities();
      setSelected(null);
    } catch { toast.error('Failed to override'); }
  };

  const statusBadge = (s) => {
    const map = { approved: 'success', rejected: 'danger', pending: 'warning' };
    return <span className={`badge badge-${map[s]}`}>{s}</span>;
  };

  const aiBadge = (ai) => {
    if (!ai) return null;
    const color = ai.result === 'real' ? 'success' : ai.result === 'fake' ? 'danger' : 'secondary';
    return <span className={`badge badge-${color}`}>{ai.adminOverride ? '⚡ ' : '🤖 '}{ai.result} ({ai.confidence}%)</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h1>Activity Monitoring</h1>
        <p>Review and manage eco-activity submissions ({total} total)</p>
      </div>

      <div className="card">
        <div className="search-bar">
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} style={{ width: 150 }}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} style={{ width: 160 }}>
            <option value="">All Categories</option>
            {['recycling', 'planting', 'cleanup', 'conservation', 'other'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {loading ? <div className="loading">Loading...</div> : (
          <table>
            <thead><tr><th>Student</th><th>Activity</th><th>Category</th><th>AI Verification</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {activities.map((a) => (
                <tr key={a._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar">{a.student?.name?.[0] || '?'}</div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.student?.name}</p>
                        <p style={{ color: '#718096', fontSize: '0.75rem' }}>{a.student?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.title}</p>
                    <p style={{ color: '#718096', fontSize: '0.8rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.description}</p>
                  </td>
                  <td><span className="badge badge-info">{a.category}</span></td>
                  <td>{aiBadge(a.aiVerification)}</td>
                  <td>{statusBadge(a.status)}</td>
                  <td style={{ fontSize: '0.85rem', color: '#718096' }}>{new Date(a.submittedAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => setSelected(a)}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="pagination">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>Prev</button>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i + 1} className={page === i + 1 ? 'active' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>
          ))}
          <button onClick={() => setPage(p => p + 1)} disabled={page === pages}>Next</button>
        </div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Activity Details</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>{selected.title}</h3>
              <p style={{ color: '#718096', marginBottom: 12 }}>{selected.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                {[['Student', selected.student?.name], ['Category', selected.category], ['Status', selected.status], ['Points', selected.pointsAwarded], ['Date', new Date(selected.submittedAt).toLocaleDateString()]].map(([k, v]) => (
                  <div key={k} style={{ background: '#f7fafc', padding: 10, borderRadius: 8 }}>
                    <p style={{ color: '#718096', fontSize: '0.75rem' }}>{k}</p>
                    <p style={{ fontWeight: 600 }}>{v || '-'}</p>
                  </div>
                ))}
              </div>
              <div style={{ background: '#f0f4f8', padding: 12, borderRadius: 8, marginBottom: 16 }}>
                <p style={{ fontWeight: 600, marginBottom: 6 }}><FaRobot style={{ marginRight: 6 }} />AI Verification</p>
                <p>Result: <strong>{selected.aiVerification?.result}</strong> | Confidence: <strong>{selected.aiVerification?.confidence}%</strong></p>
                {selected.aiVerification?.adminOverride && <p style={{ color: '#ff9800', fontSize: '0.85rem' }}>⚡ Admin Override Applied</p>}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button className="btn btn-success btn-sm" onClick={() => handleAIOverride(selected._id, 'real')}>Override: Real</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleAIOverride(selected._id, 'fake')}>Override: Fake</button>
                </div>
              </div>
            </div>
            {selected.status === 'pending' && (
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={() => handleStatus(selected._id, 'approved', 50)}><FaCheck /> Approve (+50 pts)</button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleStatus(selected._id, 'rejected')}><FaTimes /> Reject</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Activities;
