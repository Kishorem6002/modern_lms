import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const typeColors = {
  contest: '#2563eb', hackathon: '#7c3aed', event: '#059669', assessment: '#d97706',
};

const statusColors = {
  upcoming: '#0369a1', ongoing: '#16a34a', completed: '#6b7280', cancelled: '#dc2626',
};

const StudentEngagement = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [viewModal, setViewModal] = useState(null);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter) params.type = filter;
      const { data } = await API.get('/engagement', { params });
      setActivities(data);
    } catch { toast.error('Failed to load activities'); }
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchActivities(); }, [fetchActivities]);

  const handleRegister = async (id) => {
    try {
      await API.post(`/engagement/${id}/register`);
      toast.success('Registered successfully!');
      fetchActivities();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to register'); }
  };

  const handleView = async (id) => {
    try {
      const { data } = await API.get(`/engagement/${id}`);
      setViewModal(data);
    } catch { toast.error('Failed to load details'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>My Activities</h1><p>Contests, hackathons, events & assessments assigned to you</p></div>
      </div>

      {/* Filter Tabs */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        <button className={`tab-btn${filter === '' ? ' active' : ''}`} onClick={() => setFilter('')}>All</button>
        <button className={`tab-btn${filter === 'contest' ? ' active' : ''}`} onClick={() => setFilter('contest')}>Contests</button>
        <button className={`tab-btn${filter === 'hackathon' ? ' active' : ''}`} onClick={() => setFilter('hackathon')}>Hackathons</button>
        <button className={`tab-btn${filter === 'event' ? ' active' : ''}`} onClick={() => setFilter('event')}>Events</button>
        <button className={`tab-btn${filter === 'assessment' ? ' active' : ''}`} onClick={() => setFilter('assessment')}>Assessments</button>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
          {activities.map((a) => (
            <div key={a._id} className="card" style={{ borderTop: `4px solid ${typeColors[a.type]}`, transition: 'transform 0.2s', cursor: 'default' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{a.title}</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="badge" style={{ background: typeColors[a.type] + '20', color: typeColors[a.type], fontSize: '0.7rem' }}>{a.type}</span>
                  <span className="badge" style={{ background: statusColors[a.status] + '20', color: statusColors[a.status], fontSize: '0.7rem' }}>{a.status}</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 12, lineHeight: 1.5 }}>
                {a.description.slice(0, 120)}{a.description.length > 120 ? '...' : ''}
              </p>
              
              {a.prizes && (
                <div style={{ marginBottom: 12 }}>
                  <span style={{ background: '#fef3c7', padding: '4px 8px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, color: '#92400e' }}>🏆 Reward: {a.prizes}</span>
                </div>
              )}

              {a.maxParticipants > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    👥 Spots remaining: <strong style={{ color: a.maxParticipants - a.participants?.length <= 5 ? '#dc2626' : '#10b981' }}>{a.maxParticipants - (a.participants?.length || 0)}</strong>
                  </span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Start</p>
                  <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{a.startDate}</p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>End</p>
                  <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{a.endDate}</p>
                </div>
              </div>
              {a.isRegistered && (
                <div style={{ background: '#dcfce7', padding: '8px 10px', borderRadius: 6, marginBottom: 12, textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#16a34a' }}>✓ Registered</p>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleView(a._id)}>View Details</button>
                {!a.isRegistered && (a.status === 'upcoming' || a.status === 'ongoing') && (
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleRegister(a._id)}>Register</button>
                )}
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
              <p>No activities assigned to you yet</p>
            </div>
          )}
        </div>
      )}

      {/* View Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.title}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <span className="badge" style={{ background: typeColors[viewModal.type] + '20', color: typeColors[viewModal.type] }}>{viewModal.type}</span>
              <span className="badge" style={{ background: statusColors[viewModal.status] + '20', color: statusColors[viewModal.status] }}>{viewModal.status}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{viewModal.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                ['Start Date', viewModal.startDate],
                ['End Date', viewModal.endDate],
                ['Venue', viewModal.venue || 'TBA'],
                ['Participants', `${viewModal.participants?.length || 0}${viewModal.maxParticipants > 0 ? ` / ${viewModal.maxParticipants}` : ''}`],
              ].map(([k, v]) => (
                <div key={k} style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>{k}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{v}</p>
                </div>
              ))}
            </div>
            {viewModal.prizes && (
              <div style={{ background: '#fef3c7', padding: '10px 12px', borderRadius: 6, marginBottom: 12 }}>
                <p style={{ fontSize: '0.7rem', color: '#92400e', marginBottom: 2 }}>Prizes / Rewards</p>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#78350f' }}>{viewModal.prizes}</p>
              </div>
            )}
            {viewModal.registrationLink && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Registration Link</p>
                <a href={viewModal.registrationLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ display: 'inline-block' }}>Open Registration →</a>
              </div>
            )}
            {viewModal.resources?.length > 0 && (
              <div>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Resources</p>
                {viewModal.resources.map((r, i) => (
                  <div key={i} style={{ marginBottom: 6 }}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontSize: '0.875rem', textDecoration: 'underline' }}>{r.label || r.url}</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentEngagement;
