// ═══════════════════════════════════════════════════════════
// FACULTY STUDENTS - ERP LEVEL (UPGRADED)
// Features: Individual Profiles, Performance Analytics, Export
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';

const FacultyStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ batch: '', academicYear: '', semester: '', search: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [profileModal, setProfileModal] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const PER_PAGE = 15;

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PER_PAGE };
      if (filters.batch) params.batch = filters.batch;
      if (filters.academicYear) params.academicYear = filters.academicYear;
      if (filters.semester) params.semester = filters.semester;
      if (filters.search) params.search = filters.search;
      const { data } = await API.get('/faculty/my-students', { params });
      setStudents(data.students || data);
      setTotalPages(data.pages || Math.ceil((data.students || data).length / PER_PAGE));
    } catch { toast.error('Failed to load students'); }
    setLoading(false);
  }, [filters, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const viewProfile = async (student) => {
    setProfileModal(student);
    setProfileData(null);
    setAnalytics(null);
    try {
      const [attRes, assignRes, examRes, analyticsRes] = await Promise.all([
        API.get(`/faculty/student/${student._id}/attendance`),
        API.get(`/faculty/student/${student._id}/assignments`),
        API.get(`/faculty/student/${student._id}/exams`),
        API.get(`/faculty/student/${student._id}/analytics`),
      ]);
      setProfileData({
        attendance: attRes.data,
        assignments: assignRes.data,
        exams: examRes.data,
      });
      setAnalytics(analyticsRes.data);
    } catch { toast.error('Failed to load student profile'); }
  };

  const exportCSV = () => {
    const headers = ['Name', 'Reg No', 'Program', 'Batch', 'Year', 'Semester', 'Email'];
    const rows = students.map((s) => [s.name, s.registerNumber, s.program, s.batch, s.academicYear, s.semester, s.email]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Exported successfully');
  };

  const paginated = students;
  
  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [filters]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Students</h1>
          <p>{students.length} students in your department</p>
        </div>
        <button className="btn btn-secondary" onClick={exportCSV} disabled={students.length === 0}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search name or reg no..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            style={{ flex: 1, minWidth: 200 }}
          />
          <select value={filters.academicYear} onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}>
            <option value="">All Years</option>
            {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={filters.semester} onChange={(e) => setFilters({ ...filters, semester: e.target.value })}>
            <option value="">All Semesters</option>
            {['1','2','3','4','5','6','7','8'].map((s) => <option key={s} value={s}>Sem {s}</option>)}
          </select>
          <input
            type="text"
            placeholder="Batch (e.g. 2023-2027)"
            value={filters.batch}
            onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
            style={{ width: 180 }}
          />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {['#', 'Name', 'Reg No', 'Program', 'Batch', 'Year', 'Semester', 'Actions'].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((s, i) => (
                    <tr key={s._id}>
                      <td>{(page - 1) * PER_PAGE + i + 1}</td>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td>{s.registerNumber}</td>
                      <td>{s.program}</td>
                      <td>{s.batch}</td>
                      <td>{s.academicYear}</td>
                      <td>Sem {s.semester}</td>
                      <td>
                        <button className="btn btn-primary btn-sm" onClick={() => viewProfile(s)}>View Profile</button>
                      </td>
                    </tr>
                  ))}
                  {paginated.length === 0 && (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No students found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Page {page} of {totalPages} ({students.length} total)</span>
                <button onClick={() => setPage((p) => p - 1)} disabled={page === 1}>Prev</button>
                <button onClick={() => setPage((p) => p + 1)} disabled={page === totalPages}>Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Student Profile Modal */}
      {profileModal && (
        <div className="modal-overlay" onClick={() => setProfileModal(null)}>
          <div className="modal" style={{ maxWidth: 800, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{profileModal.name} - Profile</h2>
              <button className="modal-close" onClick={() => setProfileModal(null)}>×</button>
            </div>
            
            {/* Basic Info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                ['Register Number', profileModal.registerNumber],
                ['Email', profileModal.email],
                ['Program', profileModal.program],
                ['Batch', profileModal.batch],
                ['Academic Year', profileModal.academicYear],
                ['Semester', `Sem ${profileModal.semester}`],
              ].map(([label, value]) => (
                <div key={label} style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{value || '—'}</p>
                </div>
              ))}
            </div>

            {!profileData || !analytics ? (
              <div className="loading">Loading profile data & analytics...</div>
            ) : (
              <>
                {/* ── Analytics Overview (Graphical) ── */}
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>
                    Performance Analytics
                  </h3>
                  
                  {/* Stats Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
                    <div style={s.statCard}>
                      <p style={s.statLabel}>Global Rank</p>
                      <p style={s.statValue}>#{analytics.leaderboard.rank}</p>
                      <p style={s.statSub}>Top {Math.max(1, Math.round((analytics.leaderboard.rank / students.length) * 100))}%</p>
                    </div>
                    <div style={s.statCard}>
                      <p style={s.statLabel}>Eco Points</p>
                      <p style={s.statValue}>{analytics.leaderboard.totalPoints}</p>
                      <p style={s.statSub}>Level {analytics.leaderboard.level}</p>
                    </div>
                    <div style={s.statCard}>
                      <p style={s.statLabel}>Coding Status</p>
                      <p style={s.statValue}>{analytics.codingStats.accepted}/{analytics.codingStats.total}</p>
                      <p style={s.statSub}>Challenges Solved</p>
                    </div>
                    <div style={s.statCard}>
                      <p style={s.statLabel}>Attendance</p>
                      <p style={{ ...s.statValue, color: profileData.attendance.percentage < 75 ? '#dc2626' : '#10b981' }}>{profileData.attendance.percentage}%</p>
                      <p style={s.statSub}>{profileData.attendance.present} Present</p>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    {/* Assignment Trend Chart */}
                    <div className="card" style={{ padding: 16 }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 12 }}>Assignment Performance Trend (%)</p>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={analytics.assignmentTrend}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="title" hide />
                          <YAxis domain={[0, 100]} fontSize={10} />
                          <Tooltip labelStyle={{ color: '#000' }} />
                          <Line type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Coding/Contest Pie Chart */}
                    <div className="card" style={{ padding: 16 }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 12 }}>Coding Accuracy</p>
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Solved', value: analytics.codingStats.accepted },
                              { name: 'Attempted', value: analytics.codingStats.total - analytics.codingStats.accepted },
                            ]}
                            innerRadius={40}
                            outerRadius={70}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            <Cell fill="#10b981" />
                            <Cell fill="#e2e8f0" />
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Course Breakdown Bar Chart */}
                  <div className="card" style={{ padding: 16, marginTop: 20 }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 12 }}>Subject-wise Performance (%)</p>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={analytics.courseBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="title" fontSize={10} tick={{ fill: '#64748b' }} />
                        <YAxis domain={[0, 100]} fontSize={10} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} />
                        <Legend />
                        <Bar dataKey="attendance" name="Attendance" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="assignments" name="Assignments" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* ── Tabular Details ── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {/* Contests Table */}
                  <div>
                    <h3 style={s.sectionTitle}>Contest Participation</h3>
                    <div style={s.tableWrap}>
                      <table>
                        <thead><tr><th>Contest</th><th>Score</th><th>Rank</th></tr></thead>
                        <tbody>
                          {analytics.contestStats.map((c, i) => (
                            <tr key={i}>
                              <td style={{ fontSize: '0.8125rem' }}>{c.title}</td>
                              <td style={{ fontWeight: 600 }}>{c.score}</td>
                              <td><span className="badge badge-success">#{c.rank}</span></td>
                            </tr>
                          ))}
                          {analytics.contestStats.length === 0 && <tr><td colSpan={3} style={s.emptyTd}>No contests attended</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Assignment Scores */}
                  <div>
                    <h3 style={s.sectionTitle}>Assignment Scores</h3>
                    <div style={s.tableWrap}>
                      <table>
                        <thead><tr><th>Assignment</th><th>Score</th><th>Status</th></tr></thead>
                        <tbody>
                          {profileData.assignments.map((a) => (
                            <tr key={a._id}>
                              <td style={{ fontSize: '0.8125rem' }}>{a.title}</td>
                              <td style={{ fontWeight: 600 }}>{a.marks !== null ? `${a.marks}/${a.maxMarks}` : '—'}</td>
                              <td><span className={`badge ${a.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>{a.status}</span></td>
                            </tr>
                          ))}
                          {profileData.assignments.length === 0 && <tr><td colSpan={3} style={s.emptyTd}>No assignments found</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Exam Results */}
                <div style={{ marginTop: 20 }}>
                  <h3 style={s.sectionTitle}>Exam Performance</h3>
                  <div style={s.tableWrap}>
                    <table>
                      <thead><tr><th>Exam</th><th>Type</th><th>Score</th><th>Grade</th></tr></thead>
                      <tbody>
                        {profileData.exams.map((e) => (
                          <tr key={e._id}>
                            <td style={{ fontSize: '0.8125rem' }}>{e.title}</td>
                            <td style={{ textTransform: 'capitalize' }}>{e.examType}</td>
                            <td style={{ fontWeight: 600 }}>{e.marksObtained}/{e.maxMarks}</td>
                            <td><span className="badge badge-success">{e.grade || '—'}</span></td>
                          </tr>
                        ))}
                        {profileData.exams.length === 0 && <tr><td colSpan={4} style={s.emptyTd}>No exam results</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const s = {
  statCard: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    padding: '12px 16px',
    borderRadius: 8,
    textAlign: 'center',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  statLabel: { fontSize: '0.75rem', color: '#64748b', fontWeight: 500, marginBottom: 4 },
  statValue: { fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.2 },
  statSub: { fontSize: '0.6875rem', color: '#94a3b8', marginTop: 4 },
  sectionTitle: { fontSize: '0.9375rem', fontWeight: 700, marginBottom: 12, color: '#1e293b' },
  tableWrap: { maxHeight: 220, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 },
  emptyTd: { textAlign: 'center', color: '#94a3b8', padding: 24, fontSize: '0.875rem' }
};

export default FacultyStudents;
