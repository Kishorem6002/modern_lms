import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import { FaBell, FaPlus, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';

const initialForm = { title: '', message: '', type: 'announcement' };

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchNotifications = async () => {
    setLoading(true);
    try { const { data } = await API.get('/notifications'); setNotifications(data); }
    catch { }
    setLoading(false);
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await API.post('/notifications', form); toast.success('Notification sent!'); setModal(false); setForm(initialForm); fetchNotifications(); }
    catch { toast.error('Failed to send'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notification?')) return;
    try { await API.delete(`/notifications/${id}`); toast.success('Deleted'); fetchNotifications(); }
    catch { toast.error('Failed to delete'); }
  };

  const typeColor = { announcement: '#2196f3', alert: '#f44336', reward: '#4caf50' };
  const typeIcon = { announcement: '📢', alert: '⚠️', reward: '🎁' };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Notifications</h1><p>Send announcements and manage notification history</p></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><FaPlus /> Send Notification</button>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.length === 0 && <div className="empty-state"><FaBell style={{ fontSize: '3rem', marginBottom: 12 }} /><p>No notifications yet</p></div>}
          {notifications.map((n) => (
            <div key={n._id} className="card" style={{ borderLeft: `4px solid ${typeColor[n.type]}`, padding: '16px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: '1.2rem' }}>{typeIcon[n.type]}</span>
                    <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{n.title}</h3>
                    <span className="badge" style={{ background: typeColor[n.type] + '20', color: typeColor[n.type] }}>{n.type}</span>
                  </div>
                  <p style={{ color: '#4a5568', marginBottom: 8 }}>{n.message}</p>
                  <p style={{ color: '#a0aec0', fontSize: '0.8rem' }}>Sent: {new Date(n.createdAt).toLocaleString()}</p>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(n._id)}><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Send Notification</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group"><label>Message</label><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} required /></div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="announcement">📢 Announcement</option>
                  <option value="alert">⚠️ Alert</option>
                  <option value="reward">🎁 Reward</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><FaBell /> Send to All Students</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
