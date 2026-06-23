import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const typeColor = { 
  announcement: '#2196f3', alert: '#f44336', reward: '#4caf50', 
  academic_risk: '#ff9800', assignment: '#9c27b0', exam: '#e91e63', 
  mentorship: '#009688', document: '#607d8b', engagement: '#00bcd4' 
};
const typeIcon = { 
  announcement: '📢', alert: '⚠️', reward: '🎁', 
  academic_risk: '📉', assignment: '📝', exam: '📅', 
  mentorship: '🤝', document: '📄', engagement: '🎭' 
};

const ParentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/parent/notifications')
      .then((res) => { setNotifications(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load notifications'); setLoading(false); });
  }, []);

  return (
    <div>
      <div className="page-header"><h1>Notifications 🔔</h1><p>Announcements and updates</p></div>
      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.length === 0 && <div className="empty-state"><p style={{ fontSize: '3rem' }}>🔔</p><p style={{ marginTop: 12 }}>No notifications</p></div>}
          {notifications.map((n) => (
            <div key={n._id} className="card" style={{ borderLeft: `4px solid ${typeColor[n.type]}`, padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: '1.2rem' }}>{typeIcon[n.type]}</span>
                <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{n.title}</h3>
                <span className="badge" style={{ background: typeColor[n.type] + '20', color: typeColor[n.type] }}>{n.type}</span>
              </div>
              <p style={{ color: '#4a5568', marginBottom: 8 }}>{n.message}</p>
              <p style={{ color: '#a0aec0', fontSize: '0.8rem' }}>{new Date(n.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ParentNotifications;
