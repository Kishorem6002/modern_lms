import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const FacultyMentorship = () => {
  const [mentees, setMentees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [meetingData, setMeetingData] = useState({ meetingDate: new Date().toISOString().split('T')[0], notes: '', followUpRequired: false, followUpDate: '' });

  useEffect(() => {
    fetchMentees();
  }, []);

  const fetchMentees = async () => {
    try {
      const { data } = await API.get('/mentorship/mentees');
      setMentees(data);
    } catch { toast.error('Failed to load mentees'); }
    setLoading(false);
  };

  const fetchHistory = async (studentId) => {
    try {
      const { data } = await API.get(`/mentorship/history/${studentId}`);
      setHistory(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load meeting history'); }
  };

  const selectStudent = (student) => {
    setSelectedStudent(student);
    fetchHistory(student._id);
  };

  const handleLogMeeting = async (e) => {
    e.preventDefault();
    try {
      await API.post('/mentorship/meeting', { ...meetingData, student: selectedStudent._id });
      toast.success('Meeting logged successfully');
      setShowModal(false);
      setMeetingData({ meetingDate: new Date().toISOString().split('T')[0], notes: '', followUpRequired: false, followUpDate: '' });
      fetchHistory(selectedStudent._id);
    } catch { toast.error('Failed to log meeting'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Mentorship Portal</h1>
          <p>Manage your assigned mentees and track their growth</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        {/* Mentees List */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>My Mentees</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {mentees.map(s => (
              <div 
                key={s._id} 
                onClick={() => selectStudent(s)}
                style={{ 
                  padding: 12, 
                  background: selectedStudent?._id === s._id ? '#eff6ff' : '#f8fafc',
                  border: selectedStudent?._id === s._id ? '1px solid #3b82f6' : '1px solid transparent',
                  borderRadius: 8,
                  cursor: 'pointer'
                }}
              >
                <p style={{ fontWeight: 600 }}>{s.name}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{s.registerNumber} • {s.program}</p>
              </div>
            ))}
            {mentees.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8' }}>No mentees assigned</p>}
          </div>
        </div>

        {/* History & Action */}
        <div>
          {selectedStudent ? (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem' }}>{selectedStudent.name}</h2>
                    <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Academic Tracking & Feedback</p>
                  </div>
                  <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    + Log Meeting
                  </button>
                </div>

                <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  <div style={s.miniStat}>
                    <p style={s.statLabel}>Eco Points</p>
                    <p style={s.statValue}>{selectedStudent.points}</p>
                  </div>
                  <div style={s.miniStat}>
                    <p style={s.statLabel}>Academic Year</p>
                    <p style={s.statValue}>{selectedStudent.academicYear}</p>
                  </div>
                  <div style={s.miniStat}>
                    <p style={s.statLabel}>Semester</p>
                    <p style={s.statValue}>Sem {selectedStudent.semester}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginBottom: 20 }}>Meeting History</h3>
                <div className="timeline">
                  {history.map((m, i) => (
                    <div key={m._id} style={s.timelineItem}>
                      <div style={s.timelineDot}></div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <p style={{ fontWeight: 600 }}>{m.meetingDate}</p>
                          {m.status === 'scheduled' && <span className="badge badge-warning">Scheduled</span>}
                        </div>
                        <p style={{ marginTop: 6, fontSize: '0.9375rem', color: '#334155' }}>{m.notes}</p>
                        {m.followUpRequired && (
                          <div style={{ marginTop: 8, padding: '6px 10px', background: '#fff7ed', borderRadius: 4, border: '1px solid #ffedd5', fontSize: '0.75rem', color: '#c2410c' }}>
                            🔔 Follow-up on: {m.followUpDate}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {history.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8', padding: 20 }}>No meeting history found</p>}
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>Select a student to view mentorship history</p>
            </div>
          )}
        </div>
      </div>

      {/* Log Meeting Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h2>Log Mentorship Meeting</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleLogMeeting}>
              <div style={{ marginBottom: 16 }}>
                <label>Meeting Date</label>
                <input type="date" required value={meetingData.meetingDate} onChange={e => setMeetingData({...meetingData, meetingDate: e.target.value})} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label>Observation & Feedback Notes</label>
                <textarea 
                  rows="4" 
                  required 
                  placeholder="Discussed academic performance, participation in contests..." 
                  value={meetingData.notes} 
                  onChange={e => setMeetingData({...meetingData, notes: e.target.value})}
                />
              </div>
              <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" id="followup" checked={meetingData.followUpRequired} onChange={e => setMeetingData({...meetingData, followUpRequired: e.target.checked})} />
                <label htmlFor="followup" style={{ marginBottom: 0 }}>Follow-up Required?</label>
              </div>
              {meetingData.followUpRequired && (
                <div style={{ marginBottom: 16 }}>
                  <label>Follow-up Date</label>
                  <input type="date" required value={meetingData.followUpDate} onChange={e => setMeetingData({...meetingData, followUpDate: e.target.value})} />
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Meeting</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const s = {
  miniStat: { background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' },
  statLabel: { fontSize: '0.7rem', color: '#64748b', marginBottom: 2 },
  statValue: { fontWeight: 700, fontSize: '1rem' },
  timelineItem: { display: 'flex', gap: 16, marginBottom: 20, position: 'relative' },
  timelineDot: { width: 10, height: 10, background: '#3b82f6', borderRadius: '50%', marginTop: 6 }
};

export default FacultyMentorship;
