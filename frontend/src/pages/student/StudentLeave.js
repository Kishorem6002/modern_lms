import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { FaPlus, FaCalendarAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const initialForm = { reason: '', fromDate: '', toDate: '' };

const StudentLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/leave/my');
      setLeaves(data);
    } catch { toast.error('Failed to load leave records'); }
    setLoading(false);
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.fromDate > form.toDate) { toast.error('From date cannot be after To date'); return; }
    try {
      await API.post('/leave', form);
      toast.success('Leave application submitted!');
      setModal(false);
      setForm(initialForm);
      fetchLeaves();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit'); }
  };

  const statusColor = { pending: '#ff9800', approved: '#4caf50', rejected: '#f44336' };
  const statusBadge = { pending: 'warning', approved: 'success', rejected: 'danger' };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Leave Applications</h1><p>Apply for leave and track approval status</p></div>
        <button className="btn" style={{ background: '#1565c0', color: 'white' }} onClick={() => setModal(true)}><FaPlus /> Apply for Leave</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Applied', value: leaves.length, color: '#2196f3' },
          { label: 'Approved', value: leaves.filter((l) => l.status === 'approved').length, color: '#4caf50' },
          { label: 'Pending', value: leaves.filter((l) => l.status === 'pending').length, color: '#ff9800' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {leaves.length === 0 && (
            <div className="empty-state">
              <FaCalendarAlt style={{ fontSize: '3rem', color: '#cbd5e0' }} />
              <p style={{ marginTop: 12 }}>No leave applications yet</p>
            </div>
          )}
          {leaves.map((l) => (
            <div key={l._id} className="card" style={{ borderLeft: `4px solid ${statusColor[l.status]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <p style={{ fontWeight: 700, marginBottom: 4 }}>{l.reason}</p>
                  <p style={{ color: '#718096', fontSize: '0.875rem' }}>
                    <FaCalendarAlt style={{ marginRight: 6 }} />{l.fromDate} → {l.toDate}
                  </p>
                </div>
                <span className={`badge badge-${statusBadge[l.status]}`}>{l.status}</span>
              </div>
              {l.adminRemarks && (
                <div style={{ background: '#f7fafc', padding: 10, borderRadius: 8, marginTop: 8 }}>
                  <p style={{ fontSize: '0.8rem', color: '#718096' }}>Admin Remarks: <span style={{ color: '#4a5568' }}>{l.adminRemarks}</span></p>
                </div>
              )}
              <p style={{ color: '#a0aec0', fontSize: '0.75rem', marginTop: 8 }}>Applied: {new Date(l.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply for Leave</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Reason</label>
                <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} placeholder="Reason for leave..." required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>From Date</label>
                  <input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>To Date</label>
                  <input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn" style={{ background: '#1565c0', color: 'white' }}>Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentLeave;
