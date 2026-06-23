import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const StudentExams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const { data } = await API.get('/exams');
      const examsArray = data?.data || data || [];
      const today = new Date().setHours(0, 0, 0, 0);
      setExams(examsArray.filter(e => e.status === 'published' && new Date(e.deadline) >= today));
    } catch {
      toast.error('Could not fetch exam schedule');
    }
    setLoading(false);
  };

  const getDaysRemaining = (date) => {
    const diff = new Date(date) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days < 0 ? 0 : days;
  };

  if (loading) return <div className="loading">Fetching exam schedule...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Upcoming Assessments</h1>
        <p>Prepare for your scheduled internal and external examinations</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {exams.length === 0 && (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🗓️</div>
            <h3>No Exams Scheduled</h3>
            <p style={{ color: '#64748b' }}>Check back later for updates from your department.</p>
          </div>
        )}
        
      {exams.map((e) => (
          <div key={e._id} className="card" style={{ borderTop: '4px solid #2563eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <span className="badge badge-primary" style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>{e.examType}</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#2563eb' }}>{getDaysRemaining(e.deadline)}</div>
                <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase' }}>Days Left</div>
              </div>
            </div>
            
            <h3 style={{ marginBottom: 4 }}>{e.title}</h3>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: 16 }}>{e.course?.title || 'General'}</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 0', borderTop: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#64748b' }}>Date</span>
                <span style={{ fontWeight: 600 }}>{new Date(e.deadline).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#64748b' }}>Max Marks</span>
                <span style={{ fontWeight: 600 }}>{e.maxMarks}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#64748b' }}>Weightage</span>
                <span style={{ fontWeight: 600 }}>{e.weightage}%</span>
              </div>
            </div>

            {e.instructions && (
              <div style={{ marginTop: 12, padding: 10, background: '#f8fafc', borderRadius: 8, fontSize: '0.8rem', color: '#475569' }}>
                <strong>Instructions:</strong> {e.instructions}
              </div>
            )}
            
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 16 }}>
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentExams;
