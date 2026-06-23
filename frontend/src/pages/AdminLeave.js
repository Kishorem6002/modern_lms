import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaCheck, FaTimes } from 'react-icons/fa';

const AdminLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/leave', { params: { status: statusFilter } });
      setLeaves(data);
    } catch { }
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleAction = async (status) => {
    try {
      await API.put(`/leave/${selected._id}`, { status, adminRemarks: remarks });
      toast.success(`Leave ${status}`);
      setSelected(null);
      setRemarks('');
      fetchLeaves();
    } catch { toast.error('Failed to update'); }
  };

  const statusBadge = { pending: 'warning', approved: 'success', rejected: 'danger' };

  return (
    <div>
      <div className="page-header"><h1>Leave Requests</h1><p>Review and manage student leave applications</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total', value: leaves.length, color: '#2196f3' },
          { label: 'Pending', value: leaves.filter((l) => l.status === 'pending').length, color: '#ff9800' },
          { label: 'Approved', value: leaves.filter((l) => l.status === 'approved').length, color: '#4caf50' },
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
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? <div className="loading">Loading...</div> : (
          <table>
            <thead><tr><th>Student</th><th>Reason</th><th>From</th><th>To</th><th>Status</th><th>Applied</th><th>Actions</th></tr></thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l._id}>
                  <td><p style={{ fontWeight: 600 }}>{l.student?.name}</p><p style={{ color: '#718096', fontSize: '0.8rem' }}>{l.student?.department || l.student?.email || ''}</p></td>
                  <td style={{ maxWidth: 180 }}><p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.875rem' }}>{l.reason}</p></td>
                  <td style={{ fontSize: '0.875rem' }}>{l.fromDate}</td>
                  <td style={{ fontSize: '0.875rem' }}>{l.toDate}</td>
                  <td><span className={`badge badge-${statusBadge[l.status]}`}>{l.status}</span></td>
                  <td style={{ color: '#718096', fontSize: '0.85rem' }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                  <td>
                    {l.status === 'pending' ? (
                      <button className="btn btn-primary btn-sm" onClick={() => { setSelected(l); setRemarks(''); }}>Review</button>
                    ) : (
                      <span style={{ color: '#a0aec0', fontSize: '0.8rem' }}>Reviewed</span>
                    )}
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
              <h2>Review Leave Request</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div style={{ background: '#f7fafc', padding: 14, borderRadius: 8, marginBottom: 16 }}>
              <p style={{ fontWeight: 600 }}>{selected.student?.name}</p>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginTop: 4 }}>📅 {selected.fromDate} → {selected.toDate}</p>
              <p style={{ color: '#4a5568', marginTop: 8 }}>{selected.reason}</p>
            </div>
            <div className="form-group">
              <label>Remarks (optional)</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} placeholder="Add remarks..." />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-success" style={{ flex: 1 }} onClick={() => handleAction('approved')}><FaCheck /> Approve</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleAction('rejected')}><FaTimes /> Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeave;
