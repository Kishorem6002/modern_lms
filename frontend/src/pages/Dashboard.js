import React, { useEffect, useState } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import API from '../api/axios';

const CHART_COLORS = ['#2563eb', '#0891b2', '#7c3aed', '#059669', '#d97706'];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/analytics')
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard</div>;
  if (!data) return null;

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const trendData = data.monthlyTrend.map((m) => ({ name: monthNames[m._id.month - 1], count: m.count }));
  const categoryData = data.categoryStats.map((c) => ({ name: c._id, value: c.count }));

  const kpis = [
    { label: 'Total Students',    value: data.totalStudents,       icon: UsersIcon,   color: '#2563eb', bg: '#eff6ff' },
    { label: 'Total Activities',  value: data.totalActivities,     icon: ClipboardIcon, color: '#0891b2', bg: '#ecfeff' },
    { label: 'Approved',          value: data.approvedActivities,  icon: CheckIcon,   color: '#059669', bg: '#f0fdf4' },
    { label: 'Pending Review',    value: data.pendingActivities,   icon: ClockIcon,   color: '#d97706', bg: '#fffbeb' },
    { label: 'Rejected',          value: data.rejectedActivities,  icon: XIcon,       color: '#dc2626', bg: '#fef2f2' },
    { label: 'Points Distributed',value: data.totalPointsDistributed, icon: StarIcon, color: '#7c3aed', bg: '#f5f3ff' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p>System overview and key performance indicators</p>
        </div>
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        {kpis.map((k) => (
          <div key={k.label} className="stat-card">
            <div className="stat-icon-wrap" style={{ background: k.bg, color: k.color }}>
              <k.icon />
            </div>
            <div className="stat-info">
              <h3>{k.value}</h3>
              <p>{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Monthly Activity Trend</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', fontSize: 13 }} />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2.5} dot={{ fill: '#2563eb', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">By Category</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', marginTop: 8 }}>
            {categoryData.map((c, i) => (
              <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: CHART_COLORS[i % CHART_COLORS.length], display: 'inline-block' }} />
                {c.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Environmental Impact */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Environmental Impact</span>
            <span className="badge badge-success">Estimated</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Trees Planted', value: data.environmentalImpact.treesPlanted, unit: 'trees', pct: Math.min((data.environmentalImpact.treesPlanted / 200) * 100, 100), color: '#059669' },
              { label: 'CO₂ Reduced', value: data.environmentalImpact.co2Reduced, unit: 'kg', pct: Math.min((data.environmentalImpact.co2Reduced / 150) * 100, 100), color: '#0891b2' },
              { label: 'Waste Collected', value: data.environmentalImpact.wasteCollected, unit: 'kg', pct: Math.min((data.environmentalImpact.wasteCollected / 300) * 100, 100), color: '#7c3aed' },
            ].map((item) => (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: item.color }}>{item.value} {item.unit}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${item.pct}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Students */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Top Performers</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>By eco-points</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Level</th>
                  <th style={{ textAlign: 'right' }}>Points</th>
                </tr>
              </thead>
              <tbody>
                {data.topStudents.map((s, i) => (
                  <tr key={s._id}>
                    <td>
                      <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: i < 3 ? '#d97706' : 'var(--text-muted)' }}>
                        {i + 1}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar" style={{ width: 28, height: 28, fontSize: '0.75rem' }}>{s.name[0]}</div>
                        <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{s.name}</span>
                      </div>
                    </td>
                    <td><span className="badge badge-secondary">Lv. {s.level}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.875rem', color: 'var(--accent)' }}>{s.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

function UsersIcon()     { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function ClipboardIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>; }
function CheckIcon()     { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>; }
function ClockIcon()     { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }
function XIcon()         { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>; }
function StarIcon()      { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }
