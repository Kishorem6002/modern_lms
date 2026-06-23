import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import API from '../api/axios';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/analytics').then((res) => { setData(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (!data) return null;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const trendData = data.monthlyTrend.map((m) => ({ name: monthNames[m._id.month - 1], activities: m.count }));
  const categoryData = data.categoryStats.map((c) => ({ name: c._id, value: c.count }));
  const statusData = [
    { name: 'Approved', value: data.approvedActivities },
    { name: 'Rejected', value: data.rejectedActivities },
    { name: 'Pending', value: data.pendingActivities },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Analytics</h1>
        <p>Platform performance and environmental impact overview</p>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {[
          { label: 'Total Students', value: data.totalStudents, color: '#2196f3', icon: '👥' },
          { label: 'Total Activities', value: data.totalActivities, color: '#ff9800', icon: '📋' },
          { label: 'Approved', value: data.approvedActivities, color: '#4caf50', icon: '✅' },
          { label: 'Rejected', value: data.rejectedActivities, color: '#f44336', icon: '❌' },
          { label: 'Pending', value: data.pendingActivities, color: '#ff9800', icon: '⏳' },
          { label: 'Points Distributed', value: data.totalPointsDistributed, color: '#9c27b0', icon: '⭐' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><h3>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Monthly Activity Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="activities" stroke="#4caf50" strokeWidth={3} dot={{ fill: '#4caf50', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Activity Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {statusData.map((_, i) => <Cell key={i} fill={['#4caf50', '#f44336', '#ff9800'][i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Activities by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#4caf50" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 700 }}>🌍 Environmental Impact</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Trees Planted (est.)', value: data.environmentalImpact.treesPlanted, unit: 'trees', color: '#4caf50', icon: '🌳' },
              { label: 'CO₂ Reduced', value: data.environmentalImpact.co2Reduced, unit: 'kg', color: '#2196f3', icon: '💨' },
              { label: 'Waste Collected', value: data.environmentalImpact.wasteCollected, unit: 'kg', color: '#ff9800', icon: '♻️' },
            ].map((item) => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.875rem', color: '#718096' }}>{item.label}</span>
                    <span style={{ fontWeight: 700, color: item.color }}>{item.value} {item.unit}</span>
                  </div>
                  <div style={{ background: '#e2e8f0', borderRadius: 4, height: 8 }}>
                    <div style={{ background: item.color, height: 8, borderRadius: 4, width: `${Math.min((item.value / 200) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20 }}>
            <h4 style={{ marginBottom: 12, fontWeight: 700 }}>Top Performers</h4>
            {data.topStudents.map((s, i) => (
              <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ fontWeight: 700, color: '#ff9800', width: 20 }}>#{i + 1}</span>
                <div className="avatar" style={{ width: 30, height: 30, fontSize: '0.8rem' }}>{s.name[0]}</div>
                <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 600 }}>{s.name}</span>
                <span style={{ fontWeight: 700, color: '#4caf50', fontSize: '0.875rem' }}>{s.points} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
