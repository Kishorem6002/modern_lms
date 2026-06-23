import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { CalendarIcon, ClipboardIcon, BookIcon, TargetIcon, AwardIcon, BellIcon, DollarIcon, FileTextIcon, SettingsIcon, FileIcon, ActivityIcon, CheckCircleIcon } from '../../components/Icons';

const StudentDashboardEnhanced = () => {
  const { student } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    attendance: null,
    assignments: [],
    exams: [],
    courses: [],
    activities: [],
    challenges: [],
    notifications: [],
    fees: null,
    analytics: null
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [attendance, assignments, exams, courses, activities, challenges, notifications, fees, analytics] = await Promise.all([
        API.get('/attendance/my').catch(() => ({ data: null })),
        API.get('/assignments').catch(() => ({ data: [] })),
        API.get('/exams/my/results').catch(() => ({ data: [] })),
        API.get('/courses', { params: { department: student?.department?._id || student?.department, semester: student?.semester } }).catch(() => ({ data: { data: [] } })),
        API.get('/student-portal/activities').catch(() => ({ data: [] })),
        API.get('/student-portal/challenges').catch(() => ({ data: [] })),
        API.get('/notifications').catch(() => ({ data: { data: [] } })),
        API.get('/fees/my').catch(() => ({ data: null })),
        API.get('/student-portal/analytics').catch(() => ({ data: null }))
      ]);

      setDashboardData({
        attendance: attendance.data,
        assignments: Array.isArray(assignments.data) ? assignments.data : [],
        exams: Array.isArray(exams.data) ? exams.data : [],
        courses: courses.data?.data || (Array.isArray(courses.data) ? courses.data : []),
        activities: Array.isArray(activities.data) ? activities.data : [],
        challenges: Array.isArray(challenges.data) ? challenges.data : [],
        notifications: notifications.data?.data || (Array.isArray(notifications.data) ? notifications.data : []),
        fees: fees.data,
        analytics: analytics.data
      });
    } catch (err) {
      console.error('Dashboard load error:', err);
      toast.error('Failed to load some dashboard data');
    }
    setLoading(false);
  }, [student]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  // Calculate stats from standardized backend analytics
  const riskData = dashboardData.analytics?.riskData || { riskLevel: 'Low', attPct: 100, pendingCount: 0, reasons: [] };
  const attendancePercentage = riskData.attPct;
  const pendingAssignments = riskData.pendingCount;
  const upcomingExams = dashboardData.exams.filter(e => new Date(e.exam?.examDate || e.exam?.deadline) > new Date()).length;
  const totalCourses = dashboardData.courses.length;
  const ecoPoints = student?.points || 0;
  const level = Math.floor(ecoPoints / 200) + 1;
  const feesPending = dashboardData.fees?.summary?.pending || 0;

  // Attendance chart data
  const attendanceChartData = [
    { name: 'Present', value: dashboardData.attendance?.stats?.present || 0, color: '#059669' },
    { name: 'Absent', value: dashboardData.attendance?.stats?.absent || 0, color: '#dc2626' }
  ];

  // Recent activities for chart
  const activityCategories = (dashboardData.activities || []).reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {});
  const activityChartData = Object.entries(activityCategories).map(([name, count]) => ({ name, count }));

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Welcome back, {student?.name?.split(' ')[0]}</h1>
          <p>Here's your academic overview for today</p>
        </div>
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </span>
      </div>

      {/* Unified Risk Alert */}
      {riskData.riskLevel !== 'Low' && (
        <div className="card" style={{ marginBottom: 24, borderLeft: `4px solid ${riskData.riskLevel === 'High' ? '#dc2626' : '#f59e0b'}`, background: riskData.riskLevel === 'High' ? '#fef2f2' : '#fffbeb' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ background: riskData.riskLevel === 'High' ? '#fee2e2' : '#fef3c7', padding: 12, borderRadius: '50%', color: riskData.riskLevel === 'High' ? '#dc2626' : '#d97706' }}>
              <TargetIcon style={{ width: 24, height: 24 }} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: riskData.riskLevel === 'High' ? '#991b1b' : '#92400e', marginBottom: 4 }}>
                Academic Risk Status: {riskData.riskLevel}
              </h3>
              <p style={{ fontSize: '0.875rem', color: riskData.riskLevel === 'High' ? '#b91c1c' : '#b45309' }}>
                Reasons: {riskData.reasons.join(', ')}. Please take action to improve your standing.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/student/assignments" className="btn btn-primary btn-sm">Complete Tasks</Link>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats Grid */}
      <div className="stats-grid">
        {[
          { label: 'Attendance', value: `${attendancePercentage}%`, Icon: CalendarIcon, color: attendancePercentage >= 75 ? '#16a34a' : '#dc2626', bg: attendancePercentage >= 75 ? '#f0fdf4' : '#fef2f2', link: '/student/attendance' },
          { label: 'Pending Assignments', value: pendingAssignments, Icon: ClipboardIcon, color: '#2563eb', bg: '#eff6ff', link: '/student/assignments' },
          { label: 'Upcoming Exams', value: upcomingExams, Icon: FileTextIcon, color: '#7c3aed', bg: '#f5f3ff', link: '/student/results' },
          { label: 'Enrolled Courses', value: totalCourses, Icon: BookIcon, color: '#0891b2', bg: '#ecfeff', link: '/student/courses' },
          { label: 'Eco Points', value: ecoPoints, Icon: AwardIcon, color: '#d97706', bg: '#fffbeb', link: '/student/leaderboard' },
          { label: 'Current Level', value: `Lv. ${level}`, Icon: TargetIcon, color: '#059669', bg: '#f0fdf4', link: '/student/leaderboard' },
          { label: 'Global Rank', value: dashboardData.analytics?.rank ? `#${dashboardData.analytics.rank}` : '—', Icon: AwardIcon, color: '#f59e0b', bg: '#fffbeb', link: '/student/leaderboard' },
        ].map((stat) => (
          <Link key={stat.label} to={stat.link} style={{ textDecoration: 'none' }}>
            <div className="stat-card">
              <div className="stat-icon-wrap" style={{ background: stat.bg, color: stat.color }}>
                <stat.Icon />
              </div>
              <div className="stat-info">
                <h3>{stat.value}</h3>
                <p>{stat.label}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Pending Assignments */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ClipboardIcon />
                <span className="card-title">Pending Assignments</span>
              </div>
              <Link to="/student/assignments" className="btn btn-ghost btn-sm">View all</Link>
            </div>
            {pendingAssignments === 0 ? (
              <div className="empty-state" style={{ padding: 40 }}>
                <CheckCircleIcon style={{ width: 32, height: 32, color: 'var(--success)', marginBottom: 8 }} />
                <p>All caught up! No pending assignments</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {dashboardData.assignments.filter(a => !a.submissions?.some(s => s.student === student?._id)).slice(0, 5).map((assignment) => {
                  const isOverdue = new Date(assignment.deadline) < new Date();
                  return (
                    <div key={assignment._id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 6, borderLeft: `3px solid ${isOverdue ? '#dc2626' : '#2563eb'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{assignment.title}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {assignment.course?.title} • Due: {assignment.deadline?.split('T')[0]}
                          </p>
                        </div>
                        <span className={`badge ${isOverdue ? 'badge-danger' : 'badge-warning'}`}>
                          {isOverdue ? 'Overdue' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Attendance Overview */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CalendarIcon />
                <span className="card-title">Attendance Overview</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={attendanceChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                      {attendanceChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>Overall Percentage</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: attendancePercentage >= 75 ? '#059669' : '#dc2626' }}>
                    {attendancePercentage}%
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Present</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 600, color: '#059669' }}>{dashboardData.attendance?.stats?.present || 0}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Absent</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 600, color: '#dc2626' }}>{dashboardData.attendance?.stats?.absent || 0}</p>
                  </div>
                </div>
                {attendancePercentage < 75 && (
                  <div style={{ padding: 8, background: '#fef2f2', borderRadius: 4, border: '1px solid #fecaca' }}>
                    <p style={{ fontSize: '0.75rem', color: '#991b1b' }}>⚠️ Below 75% - Risk of detention</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Academic Performance Trend */}
          {dashboardData.analytics?.assignmentTrend?.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ActivityIcon />
                  <span className="card-title">Academic Performance Trend</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dashboardData.analytics.assignmentTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="title" hide />
                  <YAxis domain={[0, 100]} fontSize={10} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
                Assignment scores over time (%)
              </p>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Upcoming Exams */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileTextIcon />
                <span className="card-title">Upcoming Exams</span>
              </div>
              <Link to="/student/results" className="btn btn-ghost btn-sm">View all</Link>
            </div>
            {upcomingExams === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <CalendarIcon style={{ width: 28, height: 28, color: 'var(--text-muted)', marginBottom: 8 }} />
                <p>No upcoming exams</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {dashboardData.exams.filter(e => new Date(e.exam?.examDate || e.exam?.deadline) > new Date()).slice(0, 3).map((exam) => (
                  <div key={exam.exam._id} style={{ padding: 10, background: 'var(--bg)', borderRadius: 6 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{exam.exam.title}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {exam.exam.course?.title} • {exam.exam.examDate?.split('T')[0]}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Coding Proficiency */}
          {dashboardData.analytics?.codingStats && (
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <TargetIcon />
                  <span className="card-title">Coding Proficiency</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Solved', value: dashboardData.analytics.codingStats.accepted },
                          { name: 'Remaining', value: Math.max(0, dashboardData.analytics.codingStats.total - dashboardData.analytics.codingStats.accepted) },
                        ]}
                        innerRadius={35}
                        outerRadius={55}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#e2e8f0" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ flex: 1.2 }}>
                  <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {dashboardData.analytics.codingStats.accepted} / {dashboardData.analytics.codingStats.total}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Challenges Solved</p>
                  <div style={{ marginTop: 8, height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        background: '#10b981', 
                        width: `${(dashboardData.analytics.codingStats.accepted / Math.max(1, dashboardData.analytics.codingStats.total)) * 100}%` 
                      }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Notifications */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BellIcon />
                <span className="card-title">Notifications</span>
              </div>
              <Link to="/student/notifications" className="btn btn-ghost btn-sm">View all</Link>
            </div>
            {dashboardData.notifications.length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <BellIcon style={{ width: 28, height: 28, color: 'var(--text-muted)', marginBottom: 8 }} />
                <p>No new notifications</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {dashboardData.notifications.slice(0, 3).map((notif) => (
                  <div key={notif._id} style={{ padding: 10, background: 'var(--bg)', borderRadius: 6 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{notif.title}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fee Status */}
          {feesPending > 0 && (
            <div className="alert alert-warning">
              <DollarIcon />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>Pending Fee Payment</p>
                <p style={{ fontSize: '0.8125rem' }}>You have pending fees of ₹{feesPending}</p>
                <Link to="/student/fees" className="btn btn-sm" style={{ marginTop: 8, background: 'var(--warning)', color: '#fff' }}>
                  View Details
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity Chart */}
      {activityChartData.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ActivityIcon />
              <span className="card-title">My Eco Activities by Category</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={activityChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Quick Actions</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {[
            { label: 'View Courses', Icon: BookIcon, link: '/student/courses' },
            { label: 'Submit Assignment', Icon: ClipboardIcon, link: '/student/assignments' },
            { label: 'Check Attendance', Icon: CalendarIcon, link: '/student/attendance' },
            { label: 'View Results', Icon: FileTextIcon, link: '/student/results' },
            { label: 'My Documents', Icon: FileIcon, link: '/student/documents' },
            { label: 'Settings', Icon: SettingsIcon, link: '/student/settings' },
          ].map((action) => (
            <Link key={action.label} to={action.link} className="btn btn-secondary" style={{ flexDirection: 'column', height: 'auto', padding: '16px 12px', gap: 8 }}>
              <action.Icon />
              <span style={{ fontSize: '0.8125rem' }}>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardEnhanced;
