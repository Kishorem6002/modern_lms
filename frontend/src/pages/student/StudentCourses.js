import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { BookIcon, CalendarIcon, AwardIcon, LayersIcon, UserIcon, MailIcon, XIcon } from '../../components/Icons';

const StudentCourses = () => {
  const { student } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [materials, setMaterials] = useState([]);

  const fetchCourses = useCallback(async () => {
    try {
      // Get courses for student's department and semester
      const { data } = await API.get('/courses', {
        params: {
          department: student?.department?._id || student?.department,
          semester: student?.semester
        }
      });
      setCourses(data);
    } catch (err) {
      toast.error('Failed to load courses');
    }
    setLoading(false);
  }, [student]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const viewCourse = async (course) => {
    setSelectedCourse(course);
    try {
      // Fetch materials for this course
      const { data } = await API.get('/student-portal/content', {
        params: { course: course._id }
      });
      setMaterials(data);
    } catch (err) {
      setMaterials([]);
    }
  };

  if (loading) return <div className="loading">Loading courses...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Courses</h1>
          <p>View your enrolled courses and study materials</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Total Courses', value: courses.length, color: '#2563eb', bg: '#eff6ff', Icon: BookIcon },
          { label: 'Current Semester', value: student?.semester ? `Sem ${student.semester}` : '—', color: '#16a34a', bg: '#f0fdf4', Icon: CalendarIcon },
          { label: 'Total Credits', value: courses.reduce((sum, c) => sum + (c.credits || 0), 0), color: '#7c3aed', bg: '#f5f3ff', Icon: AwardIcon },
          { label: 'Department', value: student?.department?.name || student?.department || '—', color: '#d97706', bg: '#fffbeb', Icon: LayersIcon },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon-wrap" style={{ background: stat.bg, color: stat.color }}>
              <stat.Icon />
            </div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Courses Grid */}
      {courses.length === 0 ? (
        <div className="empty-state" style={{ padding: 80 }}>
          <BookIcon style={{ width: 48, height: 48, color: 'var(--text-muted)', marginBottom: 12 }} />
          <p style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>No courses found</p>
          <p>Courses will appear here once you're enrolled</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {courses.map((course) => (
            <div key={course._id} className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }} onClick={() => viewCourse(course)}>
              {/* Course Header */}
              <div style={{ background: 'var(--primary)', padding: 20, color: '#fff', borderBottom: '3px solid var(--accent)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.75rem', fontWeight: 600 }}>
                    {course.code}
                  </span>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.75rem', fontWeight: 600 }}>
                    {course.credits} Credits
                  </span>
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>{course.title}</h3>
                <p style={{ fontSize: '0.8125rem', opacity: 0.85 }}>Semester {course.semester}</p>
              </div>

              {/* Course Body */}
              <div style={{ padding: 16 }}>
                {course.description && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 }}>
                    {course.description.length > 100 ? course.description.substring(0, 100) + '...' : course.description}
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {course.faculty && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <UserIcon style={{ width: 14, height: 14, color: 'var(--text-muted)' }} />
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{course.faculty.name}</span>
                    </div>
                  )}
                  
                  {course.enrolledStudents && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Enrolled:</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{course.enrolledStudents.length} students</span>
                    </div>
                  )}
                </div>

                <button 
                  className="btn btn-primary btn-sm" 
                  style={{ width: '100%', marginTop: 12 }}
                  onClick={(e) => { e.stopPropagation(); viewCourse(course); }}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Details Modal */}
      {selectedCourse && (
        <div className="modal-overlay" onClick={() => setSelectedCourse(null)}>
          <div className="modal" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{selectedCourse.title}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 4 }}>
                  {selectedCourse.code} • {selectedCourse.credits} Credits • Semester {selectedCourse.semester}
                </p>
              </div>
              <button className="modal-close" onClick={() => setSelectedCourse(null)}>
                <XIcon />
              </button>
            </div>

            {/* Course Info */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ background: 'var(--bg)', padding: '12px 14px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <UserIcon style={{ width: 12, height: 12 }} /> Faculty
                  </p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedCourse.faculty?.name || '—'}</p>
                  {selectedCourse.faculty?.email && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MailIcon style={{ width: 11, height: 11 }} />
                      {selectedCourse.faculty.email}
                    </p>
                  )}
                </div>
                <div style={{ background: 'var(--bg)', padding: '12px 14px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <LayersIcon style={{ width: 12, height: 12 }} /> Department
                  </p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {typeof selectedCourse.department === 'object' ? selectedCourse.department?.name : selectedCourse.department || '—'}
                  </p>
                </div>
              </div>

              {selectedCourse.description && (
                <div style={{ marginTop: 12, background: 'var(--bg)', padding: '12px 14px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Description</p>
                  <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{selectedCourse.description}</p>
                </div>
              )}
            </div>

            {/* Study Materials */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Study Materials</h3>
              {materials.length === 0 ? (
                <div className="empty-state" style={{ padding: 40 }}>
                  <BookIcon style={{ width: 32, height: 32, color: 'var(--text-muted)', marginBottom: 8 }} />
                  <p>No materials available yet</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {materials.map((material) => (
                    <div key={material._id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{material.title}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {material.type} • {new Date(material.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {material.url && (
                        <a href={material.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                          View
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentCourses;
