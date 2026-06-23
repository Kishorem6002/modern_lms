import React, { useEffect, useState } from 'react';
import API from '../../api/axios';

const typeColor = { 
  announcement: '#2563eb', alert: '#ef4444', reward: '#10b981', 
  academic_risk: '#f59e0b', assignment: '#7c3aed', 
  exam: '#dc2626', mentorship: '#059669', 
  document: '#64748b', engagement: '#0891b2' 
};
const typeIcon = { 
  announcement: '📢', alert: '⚠️', reward: '🎁', 
  academic_risk: '📉', assignment: '📝', 
  exam: '📅', mentorship: '🤝', 
  document: '📄', engagement: '🎭' 
};

const StudentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(null);

  const fetchData = async () => {
    try {
      const [nRes, pRes] = await Promise.all([
        API.get('/notifications'),
        API.get('/student-portal/profile')
      ]);
      setNotifications(nRes.data);
      setStudentId(pRes.data._id);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const markRead = async (id) => {
    try {
      await API.post(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, readBy: [...n.readBy, studentId] } : n));
    } catch {}
  };

  return (
    <div>
      <div className="page-header">
        <h1>Notifications 🔔</h1>
        <p>Stay updated with academic alerts and announcements</p>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {notifications.length === 0 && <div className="empty-state"><p style={{ fontSize: '3rem' }}>🔔</p><p style={{ marginTop: 12 }}>No notifications yet</p></div>}
          {notifications.map((n) => {
            const isRead = n.readBy?.includes(studentId);
            return (
              <div key={n._id} className="card" style={{ borderLeft: `4px solid ${typeColor[n.type]}`, opacity: isRead ? 0.7 : 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <span style={{ fontSize: '1.2rem' }}>{typeIcon[n.type]}</span>
                      <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{n.title}</h3>
                      {!isRead && <span style={{ width: 8, height: 8, background: '#ef4444', borderRadius: '50%' }}></span>}
                    </div>
                    <p style={{ color: '#475569', marginBottom: 10, fontSize: '0.9375rem', lineHeight: 1.5 }}>{n.message}</p>
                    <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  {!isRead && (
                    <button onClick={() => markRead(n._id)} className="btn btn-secondary btn-sm" style={{ padding: '4px 12px', fontSize: '0.75rem' }}>Mark Read</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentNotifications;
