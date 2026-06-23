import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const ParentMeetings = () => {
  const [children, setChildren] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    studentId: '',
    type: 'General',
    notes: '',
    date: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [cRes, mRes] = await Promise.all([
        API.get('/parent-portal/children'),
        API.get('/parent-portal/meetings')
      ]);
      setChildren(cRes.data);
      setMeetings(mRes.data);
      if (cRes.data.length > 0) {
        setFormData(prev => ({ ...prev, studentId: cRes.data[0]._id }));
      }
    } catch {
      toast.error('Failed to load records');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const selectedChild = children.find(c => c._id === formData.studentId);
    if (!selectedChild?.mentor) {
      return toast.error('No mentor assigned to this student. Please contact administration.');
    }

    setSubmitting(true);
    try {
      await API.post('/parent-portal/meetings/request', {
        ...formData,
        facultyId: selectedChild.mentor?._id || selectedChild.mentor
      });
      toast.success('Meeting request sent successfully!');
      setFormData({ ...formData, notes: '', date: '' });
      fetchInitialData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="loading">Loading meetings...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Parent-Faculty Meetings</h1>
        <p>Request and track consultations with your child's mentor</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
        {/* Request Form */}
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Request a New Meeting</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Child</label>
              <select 
                value={formData.studentId} 
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              >
                {children.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Consultation Type</label>
              <select 
                value={formData.type} 
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="Academic">Academic Progress</option>
                <option value="Behavioral">Behavioral / Discipline</option>
                <option value="Career">Career Guidance</option>
                <option value="General">General Inquiry</option>
              </select>
            </div>
            <div className="form-group">
              <label>Preferred Date</label>
              <input 
                type="date" 
                required
                value={formData.date} 
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Discussion Topics / Notes</label>
              <textarea 
                rows="4" 
                required
                placeholder="Briefly describe what you'd like to discuss..."
                value={formData.notes} 
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Sending Request...' : 'Submit Meeting Request'}
            </button>
          </form>
        </div>

        {/* Status List */}
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Meeting History & Status</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {meetings.length === 0 && <div className="empty-state">No meeting history found.</div>}
            {meetings.map((m) => (
              <div key={m._id} style={{ padding: 16, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span className={`badge ${
                    m.status === 'approved' ? 'badge-success' : 
                    m.status === 'pending' ? 'badge-warning' : 
                    m.status === 'completed' ? 'badge-primary' : 'badge-danger'
                  }`}>
                    {m.status.toUpperCase()}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(m.meetingDate).toLocaleDateString()}</span>
                </div>
                <h4 style={{ fontSize: '0.9rem', marginBottom: 4 }}>{m.type} Consultation - {m.student?.name}</h4>
                <p style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>Mentor: {m.faculty?.name || 'Assigned Mentor'}</p>
                <div style={{ marginTop: 10, padding: 10, background: '#fff', borderRadius: 8, fontSize: '0.85rem', color: '#475569' }}>
                  {m.notes}
                </div>
                {m.facultyRemarks && (
                  <div style={{ marginTop: 10, padding: 10, background: '#f0f9ff', borderLeft: '3px solid #0ea5e9', fontSize: '0.85rem', color: '#0369a1' }}>
                    <strong>Mentor Remarks:</strong> {m.facultyRemarks}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentMeetings;
