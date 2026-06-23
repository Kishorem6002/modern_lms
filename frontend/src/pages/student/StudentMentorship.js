import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const StudentMentorship = () => {
  const [mentor, setMentor] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({ meetingDate: '', reason: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [mentorRes, historyRes] = await Promise.all([
        API.get('/mentorship/my-mentor').catch(() => ({ data: null })),
        API.get('/mentorship/my-history').catch(() => ({ data: { data: [] } }))
      ]);
      setMentor(mentorRes.data);
      setHistory(historyRes.data?.data || historyRes.data || []);
    } catch { toast.error('Failed to load mentorship data'); }
    setLoading(false);
  };

  const handleRequestMeeting = async (e) => {
    e.preventDefault();
    try {
      const profileRes = await API.get('/student-portal/profile');
      await API.post('/parent-portal/meetings/request', {
        studentId: profileRes.data._id,
        facultyId: mentor?._id,
        type: 'General',
        notes: requestData.reason,
        date: requestData.meetingDate
      });
      toast.success('Meeting requested successfully');
      setShowRequestModal(false);
      setRequestData({ meetingDate: '', reason: '' });
      fetchData();
    } catch { toast.error('Failed to request meeting'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Mentorship & Guidance</h1>
          <p>Connect with your assigned mentor for academic guidance</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        {/* Mentor Info */}
        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ marginBottom: 20 }}>My Mentor</h3>
          {mentor ? (
            <>
              <div style={s.avatar}>{mentor.name[0]}</div>
              <h2 style={{ fontSize: '1.25rem', marginTop: 12 }}>{mentor.name}</h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{mentor.designation}</p>
              <div style={{ marginTop: 20, textAlign: 'left', background: '#f8fafc', padding: 16, borderRadius: 8 }}>
                <p style={s.infoLabel}>Email</p>
                <p style={s.infoValue}>{mentor.email}</p>
                <p style={{ ...s.infoLabel, marginTop: 10 }}>Phone</p>
                <p style={s.infoValue}>{mentor.phone || '—'}</p>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={() => setShowRequestModal(true)}>
                Request Meeting
              </button>
            </>
          ) : (
            <p style={{ color: '#94a3b8' }}>No mentor assigned yet</p>
          )}
        </div>

        {/* Meeting History */}
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Interaction History</h3>
          <div className="timeline">
            {history.map((m, i) => (
              <div key={m._id} style={s.timelineItem}>
                <div style={s.timelineDot}></div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <p style={{ fontWeight: 600 }}>{m.meetingDate}</p>
                    <span className={`badge ${m.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                      {m.status}
                    </span>
                  </div>
                  <p style={{ marginTop: 6, fontSize: '0.9375rem', color: '#334155' }}>{m.notes}</p>
                  {m.requestReason && (
                    <p style={{ marginTop: 4, fontSize: '0.8125rem', fontStyle: 'italic', color: '#64748b' }}>
                      Reason: {m.requestReason}
                    </p>
                  )}
                  {m.followUpRequired && (
                    <div style={{ marginTop: 8, padding: '6px 10px', background: '#eff6ff', borderRadius: 4, border: '1px solid #dbeafe', fontSize: '0.75rem', color: '#1e40af' }}>
                      📝 Scheduled Follow-up: {m.followUpDate}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {history.length === 0 && (
              <div className="empty-state">
                <p>No meeting records found. Your mentor will log notes here after your sessions.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2>Request Mentor Meeting</h2>
              <button className="modal-close" onClick={() => setShowRequestModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleRequestMeeting}>
              <div style={{ marginBottom: 16 }}>
                <label>Preferred Date</label>
                <input type="date" required value={requestData.meetingDate} onChange={e => setRequestData({...requestData, meetingDate: e.target.value})} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label>Reason for meeting</label>
                <textarea 
                  rows="3" 
                  required 
                  placeholder="e.g. Discussing project progress, internship advice..." 
                  value={requestData.reason} 
                  onChange={e => setRequestData({...requestData, reason: e.target.value})}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowRequestModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const s = {
  avatar: { width: 80, height: 80, borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 700, margin: '0 auto' },
  infoLabel: { fontSize: '0.7rem', color: '#64748b', marginBottom: 2 },
  infoValue: { fontWeight: 500, fontSize: '0.875rem' },
  timelineItem: { display: 'flex', gap: 16, marginBottom: 20, position: 'relative' },
  timelineDot: { width: 10, height: 10, background: '#10b981', borderRadius: '50%', marginTop: 6 }
};

export default StudentMentorship;
