// ═══════════════════════════════════════════════════════════
// FACULTY DASHBOARD - ERP LEVEL (UPGRADED)
// Features: Analytics, Quick Actions, Charts, Recent Activity
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626'];

const FacultyDashboard = () => {
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      API.get('/faculty-dashboard/dashboard'),
      API.get('/faculty-dashboard/analytics'),
    ]).then(([dashRes, analyticsRes]) => {
      setData(dashRes.data);
      setAnalytics(analyticsRes.data);
    }).catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!data) return <div className="empty-state"><p>Failed to load dashboard</p></div>;

  const chartData = data?.courses.map(c => ({ name: c.title.substring(0, 15), students: c.enrolledStudents.length })) || [];
  
  const attendanceTrend = analytics?.attendanceTrend || [];
  const assignmentStats = analytics?.assignmentStats || { pending: 0, graded: 0, total: 0 };
  const examStats = analytics?.examStats || { upcoming: 0, completed: 0 };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {data.faculty?.name}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" onClick={() => navigate('/faculty/assignments')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Assignment
          </button>
          <button className="btn btn-success" onClick={() => navigate('/faculty/attendance')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
            Mark Attendance
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div className="stat-info">
            <h3>{data?.stats.studentCount || 0}</h3>
            <p>Total Students</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#f0fdf4', color: '#059669' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <div className="stat-info">
            <h3>{data?.stats.courseCount || 0}</h3>
            <p>Active Courses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#fef3c7', color: '#d97706' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div className="stat-info">
            <h3>{assignmentStats.pending || 0}</h3>
            <p>Pending Grading</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </div>
          <div className="stat-info">
            <h3>{examStats.upcoming || 0}</h3>
            <p>Upcoming Exams</p>
          </div>
          </div>
      </div>
      
      {/* Risk Summary Grid */}
      <div className="stats-grid" style={{ marginTop: 20 }}>
        <div className="stat-card" style={{ borderLeft: '4px solid #dc2626' }}>
          <div className="stat-info">
            <h3 style={{ color: '#dc2626' }}>{analytics?.riskSummary?.high || 0}</h3>
            <p>Students at High Risk</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div className="stat-info">
            <h3 style={{ color: '#f59e0b' }}>{analytics?.riskSummary?.medium || 0}</h3>
            <p>Students at Medium Risk</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981' }}>
          <div className="stat-info">
            <h3>{Math.max(0, (analytics?.riskSummary?.total || 0) - (analytics?.riskSummary?.high || 0) - (analytics?.riskSummary?.medium || 0))}</h3>
            <p>Safe Students</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginTop: 24 }}>
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Course Enrollment</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} height={80} tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="students" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Assignment Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Graded', value: assignmentStats.graded || 1 },
                  { name: 'Pending', value: assignmentStats.pending || 1 },
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {[0, 1].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Attendance Trend */}
      {attendanceTrend.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Attendance Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={attendanceTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="present" stroke="#059669" strokeWidth={2} />
              <Line type="monotone" dataKey="absent" stroke="#dc2626" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* At-Risk Students List */}
      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontWeight: 600, marginBottom: 16, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          Academic Risk Prediction (Critical List)
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Student Name</th><th>Risk Level</th><th>Attendance</th><th>Pending Assign.</th><th>Reason</th></tr>
            </thead>
            <tbody>
              {analytics?.atRiskStudents?.map((s) => (
                <tr key={s.studentId}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td><span className={`badge ${s.riskLevel === 'High' ? 'badge-danger' : 'badge-warning'}`}>{s.riskLevel}</span></td>
                  <td style={{ color: s.attPct < 75 ? '#dc2626' : 'inherit' }}>{Math.round(s.attPct)}%</td>
                  <td>{s.pendingCount}</td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.reasons.join(', ')}</td>
                </tr>
              )) || <tr><td colSpan={5} style={{ textAlign: 'center', padding: 20 }}>No students at risk</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Students & Leaderboard */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 24 }}>
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Department Top Performers
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {analytics?.topStudents?.map((s, i) => (
              <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: i === 0 ? '#fefce8' : '#f8fafc', borderRadius: 10, border: i === 0 ? '1px solid #fef08a' : '1px solid transparent' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: i === 0 ? '#facc15' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', color: i === 0 ? '#854d0e' : '#64748b' }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{s.registerNumber}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 700, fontSize: '1rem', color: '#10b981' }}>{s.points}</p>
                  <p style={{ fontSize: '0.625rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.025em' }}>Points</p>
                </div>
              </div>
            )) || <p style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No students yet</p>}
          </div>
        </div>
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Engagement Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[
              { name: 'Contests', count: analytics?.engagementStats?.contestCount || 0 },
              { name: 'Challenges', count: analytics?.engagementStats?.challengeCount || 0 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          
          <h3 style={{ fontWeight: 600, margin: '24px 0 16px' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'View All Students', path: '/faculty/students', icon: '👥', color: '#2563eb' },
              { label: 'My Courses', path: '/faculty/courses', icon: '📚', color: '#059669' },
              { label: 'Create Exam', path: '/faculty/exams', icon: '📝', color: '#d97706' },
              { label: 'View Assignments', path: '/faculty/assignments', icon: '📄', color: '#7c3aed' },
              { label: 'Engagement Activities', path: '/faculty/engagement', icon: '🎯', color: '#dc2626' },
            ].map((action) => (
              <button
                key={action.path}
                onClick={() => navigate(action.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.border = `1px solid ${action.color}`; e.currentTarget.style.background = action.color + '10'; }}
                onMouseLeave={(e) => { e.currentTarget.style.border = '1px solid var(--border)'; e.currentTarget.style.background = '#fff'; }}
              >
                <span style={{ fontSize: '1.5rem' }}>{action.icon}</span>
                <span style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text)' }}>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
