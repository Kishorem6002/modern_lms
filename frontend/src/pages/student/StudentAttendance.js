import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const StudentAttendance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/attendance/my')
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load attendance'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  const statusColor = { present: '#10b981', absent: '#ef4444', late: '#f59e0b' };
  const pct = data?.stats?.attPct || 0;
  const required = data?.stats?.requiredFor75 || 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Attendance</h1>
          <p>Academic year tracking and compliance analytics</p>
        </div>
      </div>

      {data && (
        <>
          <div className="stats-grid">
            {[
              { label: 'Total Classes', value: data.stats.total || 0, color: '#2563eb', bg: '#eff6ff' },
              { label: 'Present', value: data.stats.present || 0, color: '#10b981', bg: '#f0fdf4' },
              { label: 'Absent', value: data.stats.absent || 0, color: '#ef4444', bg: '#fef2f2' },
              { label: 'Percentage', value: `${pct}%`, color: pct >= 75 ? '#10b981' : '#f59e0b', bg: pct >= 75 ? '#f0fdf4' : '#fffbeb' },
            ].map((s) => (
              <div key={s.label} className="stat-card" style={{ background: s.bg }}>
                <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20, marginBottom: 20 }}>
            {/* Progress Card */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontWeight: 600 }}>Overall Compliance</span>
                <span style={{ fontWeight: 700, color: pct >= 75 ? '#10b981' : '#ef4444' }}>{pct}% / 75%</span>
              </div>
              <div style={{ background: '#e2e8f0', borderRadius: 10, height: 16, overflow: 'hidden' }}>
                <div style={{ background: pct >= 75 ? '#10b981' : '#f59e0b', height: '100%', width: `${pct}%`, transition: 'width 0.8s ease' }} />
              </div>
              {pct < 75 && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: 10, fontWeight: 500 }}>⚠️ Alert: Your attendance is currently below the mandatory threshold of 75%.</p>}
            </div>

            {/* Intelligence Card */}
            <div className="card" style={{ background: pct < 75 ? '#fffbeb' : '#f0fdf4', border: `1px solid ${pct < 75 ? '#fef3c7' : '#dcfce7'}` }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Attendance Calculator</h3>
              {pct < 75 ? (
                <div>
                  <p style={{ fontSize: '0.875rem', color: '#92400e' }}>To reach <b>75%</b>, you must attend the next:</p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '12px 0' }}>
                    <span style={{ fontSize: '2.5rem', fontWeight: 800, color: '#d97706' }}>{required}</span>
                    <span style={{ fontWeight: 600, color: '#d97706' }}>Classes</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#b45309' }}>*Assuming no more absences in future sessions.</p>
                </div>
              ) : (
                <div>
                  <p style={{ fontSize: '0.875rem', color: '#166534' }}>You are currently compliant. Maintain this consistency to avoid academic risk.</p>
                  <div style={{ marginTop: 20, textAlign: 'center' }}>
                    <span style={{ fontSize: '2rem' }}>✅</span>
                    <p style={{ fontWeight: 600, color: '#166534', marginTop: 10 }}>Excellent Standing</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 16 }}>Detailed Log</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Date</th><th>Course</th><th>Faculty</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.records.map((r) => (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 600 }}>{r.date?.split('T')[0]}</td>
                      <td>{r.course?.title || '—'}</td>
                      <td>{r.faculty?.name || '—'}</td>
                      <td>
                        <span className="badge" style={{ background: (statusColor[r.status] || '#999') + '20', color: statusColor[r.status] || '#999', padding: '4px 10px' }}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentAttendance;
