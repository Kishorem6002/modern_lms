import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const ParentDashboard = () => {
  const { parent } = useAuth();
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [childData, setChildData] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const { data } = await API.get('/parent-portal/children');
      setChildren(data);
      if (data.length > 0) setSelectedChildId(data[0]._id);
      else setLoading(false);
    } catch { 
      toast.error('Failed to load children');
      setLoading(false);
    }
  };

  const fetchChildDetails = React.useCallback(async (id) => {
    setLoading(true);
    try {
      const [aRes, nRes] = await Promise.all([
        API.get(`/parent-portal/child/${id}/attendance`),
        API.get('/parent/notifications')
      ]);
      setChildData(children.find(c => c._id === id));
      setAttendance(aRes.data);
      setNotifications((nRes.data || []).slice(0, 5));
    } catch {
      toast.error('Error fetching child details');
    }
    setLoading(false);
  }, [children]);

  useEffect(() => {
    if (selectedChildId) fetchChildDetails(selectedChildId);
  }, [selectedChildId, fetchChildDetails]);

  if (loading && children.length === 0) return <div className="loading">Modern LMS V3.0 initializing...</div>;

  const attPct = attendance?.stats?.percentage || 0;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Parent Dashboard</h1>
          <p>Welcome back, {parent?.name}</p>
        </div>
        {children.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '8px 16px', borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Monitoring:</span>
            <select value={selectedChildId} onChange={(e) => setSelectedChildId(e.target.value)} style={{ border: 'none', fontWeight: 700, color: '#2563eb', outline: 'none' }}>
              {children.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ background: '#eff6ff' }}>
          <div className="stat-info">
            <h3 style={{ color: '#2563eb' }}>{attPct}%</h3>
            <p>Attendance Compliance</p>
          </div>
        </div>
        <div className="stat-card" style={{ background: '#f0fdf4' }}>
          <div className="stat-info">
            <h3 style={{ color: '#059669' }}>{childData?.points || 0}</h3>
            <p>Eco Points Earned</p>
          </div>
        </div>
        <div className="stat-card" style={{ background: attPct < 75 ? '#fff1f2' : '#f0fdf4' }}>
          <div className="stat-info">
            <h3 style={{ color: attPct < 75 ? '#dc2626' : '#059669' }}>{attPct < 75 ? 'At Risk' : 'Safe'}</h3>
            <p>Academic Standing</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20, marginTop: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Academic Performance</h2>
            <Link to="/parent/results" className="btn btn-secondary btn-sm">Full Report</Link>
          </div>
          <div style={{ height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 12, gap: 12 }}>
            <div style={{ display: 'flex', gap: 20 }}>
              <div style={{ textAlign: 'center', padding: 20, background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0', minWidth: 100 }}>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: attPct >= 75 ? '#10b981' : '#dc2626' }}>{attPct}%</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Attendance</p>
              </div>
              <div style={{ textAlign: 'center', padding: 20, background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0', minWidth: 100 }}>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb' }}>{attendance?.stats?.present || 0}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Present</p>
              </div>
              <div style={{ textAlign: 'center', padding: 20, background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0', minWidth: 100 }}>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: '#ef4444' }}>{attendance?.stats?.total - attendance?.stats?.present || 0}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Absent</p>
              </div>
            </div>
            {attPct < 75 && attendance?.stats?.requiredFor75 > 0 && (
              <div style={{ padding: '10px 20px', background: '#fef2f2', borderRadius: 8, border: '1px solid #fecaca' }}>
                <p style={{ fontSize: '0.875rem', color: '#dc2626', fontWeight: 600 }}>⚠️ Needs {attendance.stats.requiredFor75} more classes to reach 75%</p>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 }}>Recent Alerts</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8' }}>No new alerts</p>}
            {notifications.map(n => (
              <div key={n._id} style={{ padding: 12, borderRadius: 8, background: '#f8fafc', borderLeft: '4px solid #2563eb' }}>
                <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{n.title}</p>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>{n.message}</p>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: 8 }}>{new Date(n.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
          <Link to="/parent/notifications" style={{ display: 'block', textAlign: 'center', marginTop: 20, color: '#2563eb', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>View All Notifications</Link>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
