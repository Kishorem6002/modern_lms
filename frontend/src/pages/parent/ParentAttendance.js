import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const ParentAttendance = () => {
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const { data } = await API.get('/parent-portal/children');
      setChildren(data);
      if (data.length > 0) {
        setSelectedChildId(data[0]._id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      toast.error('Failed to load children records');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedChildId) {
      fetchAttendance(selectedChildId);
    }
  }, [selectedChildId]);

  const fetchAttendance = async (id) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/parent-portal/child/${id}/attendance`);
      setData(data);
    } catch (err) {
      toast.error('Could not fetch child attendance');
    }
    setLoading(false);
  };

  if (loading && children.length === 0) return <div className="loading">Initializing Parent Portal...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Attendance Monitoring</h1>
          <p>Real-time academic compliance tracking</p>
        </div>
        {children.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Switch Child:</span>
            <select 
              value={selectedChildId} 
              onChange={(e) => setSelectedChildId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}
            >
              {children.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {children.length === 0 ? (
        <div className="empty-state">No linked students found for this account.</div>
      ) : (
        <>
          {data && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Stats Bar */}
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {[
                  { label: 'Total Sessions', value: data.stats.total, color: '#2563eb', bg: '#eff6ff' },
                  { label: 'Present', value: data.stats.present, color: '#10b981', bg: '#f0fdf4' },
                  { label: 'Compliance', value: `${data.stats.percentage}%`, color: data.stats.percentage >= 75 ? '#10b981' : '#ef4444', bg: data.stats.percentage >= 75 ? '#f0fdf4' : '#fef2f2' },
                  { label: 'Threshold', value: '75%', color: '#64748b', bg: '#f8fafc' },
                ].map((s) => (
                  <div key={s.label} className="stat-card" style={{ background: s.bg }}>
                    <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
                  </div>
                ))}
              </div>

              {/* Predictive Insight */}
              <div className="card" style={{ 
                background: data.stats.percentage < 75 ? '#fff7ed' : '#f0fdf4',
                border: `1px solid ${data.stats.percentage < 75 ? '#ffedd5' : '#dcfce7'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 20
              }}>
                <div style={{ fontSize: '2.5rem' }}>{data.stats.percentage < 75 ? '⚠️' : '✅'}</div>
                <div>
                  <h3 style={{ color: data.stats.percentage < 75 ? '#9a3412' : '#166534', marginBottom: 4 }}>
                    {data.stats.percentage < 75 ? 'Attendance Shortage Warning' : 'Healthy Academic Standing'}
                  </h3>
                  <p style={{ color: data.stats.percentage < 75 ? '#c2410c' : '#15803d', fontSize: '0.9375rem' }}>
                    {data.stats.percentage < 75 
                      ? `Your child needs to attend at least ${data.stats.requiredFor75} more consecutive classes to reach the mandatory 75% threshold.`
                      : 'Your child is currently maintaining a compliant attendance record. No immediate action required.'}
                  </p>
                </div>
              </div>

              {/* Detailed Log */}
              <div className="card">
                <h3 style={{ marginBottom: 16 }}>Attendance History</h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Date</th><th>Course</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {data.records.map((r) => (
                        <tr key={r._id}>
                          <td style={{ fontWeight: 600 }}>{new Date(r.date).toLocaleDateString()}</td>
                          <td>{r.course?.title || 'General'}</td>
                          <td>
                            <span className={`badge ${r.status === 'present' ? 'badge-success' : 'badge-danger'}`}>
                              {r.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ParentAttendance;
