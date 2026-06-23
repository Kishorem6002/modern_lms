import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const FacultyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/faculty-dashboard/courses')
      .then(res => setCourses(res.data))
      .catch(() => toast.error('Failed to load courses'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>My Courses</h1>
        <p>Manage your courses and enrolled students</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {courses.map((course) => (
          <div key={course._id} className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 8 }}>{course.title}</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 4 }}>{course.code}</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              {course.description?.substring(0, 100)}{course.description?.length > 100 ? '...' : ''}
            </p>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              <strong>{course.enrolledStudents?.length || 0}</strong> students enrolled
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => setViewModal(course)}
              >View Students</button>
              <button
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => navigate('/faculty/attendance')}
              >Attendance</button>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="empty-state">
            <p>No courses assigned yet</p>
          </div>
        )}
      </div>

      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.title} — Enrolled Students</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            {viewModal.enrolledStudents?.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No students enrolled</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Name</th><th>Reg No</th><th>Year</th></tr></thead>
                  <tbody>
                    {viewModal.enrolledStudents?.map((s, i) => (
                      <tr key={s._id}>
                        <td>{i + 1}</td>
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td>{s.registerNumber || '—'}</td>
                        <td>{s.academicYear || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyCourses;
