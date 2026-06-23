import React, { useEffect, useState } from 'react';
import API from '../api/axios';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/leaderboard', { params: { limit: 20 } }).then((res) => { setLeaderboard(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const rankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const rankColor = (rank) => {
    if (rank === 1) return '#ffd700';
    if (rank === 2) return '#c0c0c0';
    if (rank === 3) return '#cd7f32';
    return '#718096';
  };

  return (
    <div>
      <div className="page-header">
        <h1>🏆 Leaderboard</h1>
        <p>Top students ranked by eco-points earned</p>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <>
          {leaderboard.length >= 3 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 20, marginBottom: 32 }}>
              {[leaderboard[1], leaderboard[0], leaderboard[2]].map((s, i) => {
                const heights = [160, 200, 140];
                const colors = ['#c0c0c0', '#ffd700', '#cd7f32'];
                return (
                  <div key={s._id} style={{ textAlign: 'center', width: 140 }}>
                    <div className="avatar" style={{ width: 60, height: 60, fontSize: '1.5rem', margin: '0 auto 8px', background: colors[i] }}>{s.name[0]}</div>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.name}</p>
                    <p style={{ color: '#4caf50', fontWeight: 700 }}>{s.points} pts · Lv.{s.level || 1}</p>
                    <div style={{ background: colors[i], height: heights[i], borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8, fontSize: '2rem' }}>
                      {i === 0 ? '🥈' : i === 1 ? '🥇' : '🥉'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="card">
            <table>
              <thead><tr><th>Rank</th><th>Student</th><th>Program</th><th>Level</th><th>Points</th></tr></thead>
              <tbody>
                {leaderboard.map((s) => (
                  <tr key={s._id} style={{ background: s.rank <= 3 ? '#fffde7' : 'white' }}>
                    <td>
                      <span style={{ fontWeight: 700, fontSize: '1.1rem', color: rankColor(s.rank) }}>{rankIcon(s.rank)}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ background: s.rank <= 3 ? '#ff9800' : '#4caf50' }}>{s.name[0]}</div>
                        <div>
                          <p style={{ fontWeight: 600 }}>{s.name}</p>
                          <p style={{ color: '#718096', fontSize: '0.8rem' }}>{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{s.program || '-'}</td>
                    <td><span className="badge badge-info">Lv. {s.level || 1}</span></td>
                    <td><span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#4caf50' }}>{s.points}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;
