import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const ParentExams = () => {
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const { data } = await API.get('/parent-portal/children');
      setChildren(data);
      if (data.length > 0) setSelectedChildId(data[0]._id);
      else setLoading(false);
    } catch {
      toast.error('Failed to load children records');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedChildId) fetchSchedule(selectedChildId);
  }, [selectedChildId]);

  const fetchSchedule = async (id) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/parent-portal/child/${id}/exams`);
      setExams(data);
    } catch {
      toast.error('Could not fetch child exam schedule');
    }
    setLoading(false);
  };

  if (loading && children.length === 0) return <div className="loading">Accessing Examination Vault...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Examination Schedule</h1>
          <p>Monitor upcoming assessments for your ward</p>
        </div>
        {children.length > 1 && (
          <select 
            value={selectedChildId} 
            onChange={(e) => setSelectedChildId(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}
          >
            {children.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
        {exams.length === 0 && (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40 }}>
            <p style={{ color: '#64748b' }}>No upcoming exams scheduled for the selected ward.</p>
          </div>
        )}
        
        {exams.map((e) => (
          <div key={e._id} className="card" style={{ 
            borderLeft: '4px solid #2563eb',
            background: new Date(e.examDate).toDateString() === new Date().toDateString() ? '#fff7ed' : '#fff'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span className="badge badge-primary">{e.examType.toUpperCase()}</span>
              {new Date(e.examDate).toDateString() === new Date().toDateString() && (
                <span style={{ fontSize: '0.7rem', color: '#ea580c', fontWeight: 700 }}>● TODAY</span>
              )}
            </div>
            
            <h3 style={{ marginBottom: 4 }}>{e.title}</h3>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{e.course?.title || 'General Course'}</p>
            
            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#64748b' }}>Exam Date</span>
                <span style={{ fontWeight: 600 }}>{new Date(e.examDate).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#64748b' }}>Max Marks</span>
                <span style={{ fontWeight: 600 }}>{e.maxMarks}</span>
              </div>
            </div>

            {e.instructions && (
              <div style={{ marginTop: 16, padding: 10, background: '#f8fafc', borderRadius: 8, fontSize: '0.8rem', color: '#475569', border: '1px solid #e2e8f0' }}>
                <strong>Guidelines:</strong> {e.instructions}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ParentExams;
