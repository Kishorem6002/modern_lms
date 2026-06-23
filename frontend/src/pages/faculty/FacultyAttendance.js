import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const FacultyAttendance = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [courseId, setCourseId] = useState('');
  const [activeTab, setActiveTab] = useState('mark'); // 'mark' or 'risk'
  const [riskData, setRiskData] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const cRes = await API.get('/courses');
      setCourses(cRes.data);
      if (cRes.data.length > 0) {
        setCourseId(cRes.data[0]._id);
      } else {
        toast.info("No courses assigned. Please contact admin.");
      }
    } catch (err) {
      toast.error('Failed to fetch courses');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (courseId && activeTab === 'mark') {
      fetchStudentsForCourse(courseId);
    }
  }, [courseId, activeTab]);

  const fetchStudentsForCourse = async (id) => {
    try {
      const res = await API.get(`/courses/${id}/students`);
      setStudents(res.data.map((s) => ({ ...s, status: 'present' })));
    } catch (err) {
      toast.error('Failed to fetch students for this course');
      setStudents([]);
    }
  };

  const fetchRiskData = async () => {
    // Note: If you want course-specific risk data, we would pass courseId.
    // For now, retaining the previous API call.
    try {
      const { data } = await API.get('/attendance/department-analytics');
      setRiskData(data);
    } catch { toast.error('Failed to fetch analytics'); }
  };

  useEffect(() => {
    if (activeTab === 'risk') fetchRiskData();
  }, [activeTab]);

  const downloadCSV = () => {
    if (!riskData) return;
    const headers = ['Name,RegNo,Attendance %,Total Classes,Present'];
    const rows = riskData.lowAttendance.map(s => `${s.name},${s.reg},${s.percentage}%,${s.total},${s.present}`);
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "low_attendance_report.csv");
    document.body.appendChild(link);
    link.click();
  };

  const updateStatus = (id, status) => {
    setStudents((prev) => prev.map((s) => s._id === id ? { ...s, status } : s));
  };

  const markAttendance = async () => {
    if (!date) { toast.error('Select a date'); return; }
    if (!courseId) { toast.error('Select a course'); return; }
    if (students.length === 0) { toast.error('No students to mark'); return; }
    setSubmitting(true);
    try {
      await API.post('/attendance/bulk', {
        date,
        courseId: courseId,
        records: students.map((s) => ({ student: s._id, status: s.status })),
      });
      toast.success('Attendance marked successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance Management</h1>
          <p>Track student presence and identify academic risk</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className={`btn ${activeTab === 'mark' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('mark')}>Mark Attendance</button>
          <button className={`btn ${activeTab === 'risk' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('risk')}>Risk Analytics</button>
        </div>
      </div>

      {activeTab === 'mark' ? (
        <div className="card">
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }} />
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
              <option value="">-- Select Course --</option>
              {courses.map((c) => <option key={c._id} value={c._id}>{c.title} ({c.code})</option>)}
            </select>
            <button onClick={() => setStudents((prev) => prev.map((s) => ({ ...s, status: 'present' })))} className="btn btn-success btn-sm">All Present</button>
            <button onClick={markAttendance} disabled={submitting} className="btn btn-primary" style={{ marginLeft: 'auto' }}>{submitting ? 'Saving...' : 'Save Attendance'}</button>
          </div>
          <div className="table-wrap">
            {courses.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No courses assigned. Please contact admin.</div>
            ) : students.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No students enrolled in this course yet.</div>
            ) : (
              <table>
                <thead><tr><th>#</th><th>Name</th><th>Reg No</th><th>Status</th></tr></thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s._id} style={{ background: s.status === 'absent' ? '#fff1f2' : '' }}>
                      <td>{i+1}</td>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td>{s.registerNumber}</td>
                      <td>
                        <select value={s.status} onChange={(e) => updateStatus(s._id, e.target.value)} className={`badge ${s.status === 'present' ? 'badge-success' : 'badge-danger'}`} style={{ border: 'none', padding: '4px 8px' }}>
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                          <option value="late">Late</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: '1.25rem' }}>{"Students At Risk (< 75% Attendance)"}</h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Total of {riskData?.lowAttendance?.length || 0} students require intervention</p>
            </div>
            <button className="btn btn-secondary" onClick={downloadCSV}>⬇ Export Report</button>
          </div>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Reg No</th><th>Classes</th><th>Percentage</th><th>Action</th></tr></thead>
              <tbody>
                {riskData?.lowAttendance?.map(s => (
                  <tr key={s._id}>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td>{s.reg}</td>
                    <td>{s.present}/{s.total}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1, height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: s.percentage < 60 ? '#ef4444' : '#f59e0b', width: `${s.percentage}%` }}></div>
                        </div>
                        <span style={{ fontWeight: 700, color: s.percentage < 60 ? '#ef4444' : '#f59e0b' }}>{s.percentage}%</span>
                      </div>
                    </td>
                    <td><button className="btn btn-danger btn-sm">Alert Parent</button></td>
                  </tr>
                ))}
                {(!riskData?.lowAttendance || riskData?.lowAttendance?.length === 0) && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Great! No students below 75% threshold.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyAttendance;
