import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const ParentLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/parent/child/leaves')
      .then((res) => { setLeaves(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load leaves'); setLoading(false); });
  }, []);

  const statusColor = { pending: '#ff9800', approved: '#4caf50', rejected: '#f44336' };
  const statusBadge = { pending: 'warning', approved: 'success', rejected: 'danger' };

  return (
    <div>
      <div className="page-header"><h1>Leave Applications</h1><p>Your child's leave request history</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total', value: leaves.length, color: '#2196f3' },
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
          {leaves.length === 0 && <div className="empty-state"><p>No leave applications</p></div>}
          {leaves.map((l) => (
            <div key={l._id} className="card" style={{ borderLeft: `4px solid ${statusColor[l.status]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <p style={{ fontWeight: 700, marginBottom: 4 }}>{l.reason}</p>
                  <p style={{ color: '#718096', fontSize: '0.875rem' }}>📅 {l.fromDate} → {l.toDate}</p>
                </div>
                <span className={`badge badge-${statusBadge[l.status]}`}>{l.status}</span>
              </div>
              {l.adminRemarks && (
                <div style={{ background: '#f7fafc', padding: 10, borderRadius: 8, marginTop: 8 }}>
                  <p style={{ fontSize: '0.8rem', color: '#718096' }}>Admin Remarks: <span style={{ color: '#4a5568' }}>{l.adminRemarks}</span></p>
                </div>
              )}
              <p style={{ color: '#a0aec0', fontSize: '0.75rem', marginTop: 8 }}>Applied: {new Date(l.createdAt).toLocaleDateString()}</p>
              {l.reviewedAt && <p style={{ color: '#a0aec0', fontSize: '0.75rem' }}>Reviewed: {new Date(l.reviewedAt).toLocaleDateString()}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ParentLeaves;
