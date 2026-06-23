import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StudentDashboard = () => {
  const { student } = useAuth();
  const [activities, setActivities] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/student-portal/activities'),
      API.get('/student-portal/challenges'),
      API.get('/student-portal/leaderboard'),
      API.get('/student-portal/notifications'),
    ]).then(([a, c, l, n]) => {
      setActivities(a.data.slice(0, 5));
      setChallenges(c.data.slice(0, 3));
      setLeaderboard(l.data.slice(0, 5));
      setNotifications(n.data.slice(0, 3));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const myRank = leaderboard.find((s) => s.email === student?.email)?.rank || '-';
  const approved = activities.filter((a) => a.status === 'approved').length;
  const pending = activities.filter((a) => a.status === 'pending').length;

  const categoryCount = activities.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {});
  const chartData = Object.entries(categoryCount).map(([name, count]) => ({ name, count }));

  const pts = student?.points || 0;
  const level = Math.floor(pts / 200) + 1;
  const levelProgress = pts % 200;
  const levelPercent = Math.min((levelProgress / 200) * 100, 100);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {student?.name?.split(' ')[0]}! 🌿</h1>
        <p>Keep up the great eco work! Here's your progress overview.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Eco Points', value: student?.points || 0, icon: '⭐', color: '#ff9800' },
          { label: 'Current Level', value: `Lv. ${level}`, icon: '🎯', color: '#9c27b0' },
          { label: 'My Rank', value: `#${myRank}`, icon: '🏆', color: '#f44336' },
          { label: 'Approved Activities', value: approved, icon: '✅', color: '#4caf50' },
          { label: 'Pending Review', value: pending, icon: '⏳', color: '#2196f3' },
          { label: 'Semester', value: student?.semester ? `Sem ${student.semester}` : '—', icon: '📚', color: '#e91e63' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><h3>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Level Progress */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontWeight: 700 }}>Level {level} Progress</span>
          <span style={{ color: '#718096', fontSize: '0.875rem' }}>{levelProgress} / 200 pts to next level</span>
        </div>
        <div style={{ background: '#e2e8f0', borderRadius: 8, height: 12 }}>
          <div style={{ background: 'linear-gradient(90deg, #1565c0, #42a5f5)', height: 12, borderRadius: 8, width: `${levelPercent}%`, transition: 'width 0.5s' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Recent Activities */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700 }}>Recent Activities</h3>
            <Link to="/student/activities" style={{ color: '#1565c0', fontSize: '0.875rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {activities.length === 0 ? <p style={{ color: '#718096', textAlign: 'center', padding: 20 }}>No activities yet. Submit your first one!</p> : activities.map((a) => (
            <div key={a._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.title}</p>
                <p style={{ color: '#718096', fontSize: '0.75rem' }}>{a.category}</p>
              </div>
              <span className={`badge badge-${a.status === 'approved' ? 'success' : a.status === 'rejected' ? 'danger' : 'warning'}`}>{a.status}</span>
            </div>
          ))}
        </div>

        {/* Active Challenges */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700 }}>Active Challenges</h3>
            <Link to="/student/challenges" style={{ color: '#1565c0', fontSize: '0.875rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {challenges.map((c) => (
            <div key={c._id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.title}</p>
                <span style={{ fontWeight: 700, color: '#ff9800', fontSize: '0.875rem' }}>+{c.points} pts</span>
              </div>
              <p style={{ color: '#718096', fontSize: '0.75rem', marginTop: 2 }}>{c.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Activity Chart */}
        {chartData.length > 0 && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>My Activities by Category</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#1565c0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Notifications */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700 }}>Latest Announcements</h3>
            <Link to="/student/notifications" style={{ color: '#1565c0', fontSize: '0.875rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {notifications.map((n) => (
            <div key={n._id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
              <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{n.title}</p>
              <p style={{ color: '#718096', fontSize: '0.8rem', marginTop: 2 }}>{n.message}</p>
              <p style={{ color: '#a0aec0', fontSize: '0.75rem', marginTop: 4 }}>{new Date(n.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
