import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const StudentLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const { student } = useAuth();

  useEffect(() => {
    API.get('/student-portal/leaderboard').then((res) => { setLeaderboard(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const rankColor = (rank) => {
    if (rank === 1) return '#ffd700';
    if (rank === 2) return '#c0c0c0';
    if (rank === 3) return '#cd7f32';
    return '#718096';
  };

  const rankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const myEntry = leaderboard.find((s) => s.email === student?.email);

  return (
    <div>
      <div className="page-header">
        <h1>🏆 Leaderboard</h1>
        <p>See how you rank among all eco warriors!</p>
      </div>

      {myEntry && (
        <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #1565c0, #1976d2)', color: 'white', border: 'none' }}>
          <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: 4 }}>Your Current Ranking</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>#{myEntry.rank}</span>
            <div>
              <p style={{ fontWeight: 700, fontSize: '1.1rem' }}>{myEntry.name}</p>
              <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>⭐ {myEntry.points} points · Level {myEntry.level || 1}</p>
            </div>
          </div>
        </div>
      )}

      {loading ? <div className="loading">Loading...</div> : (
        <>
          {leaderboard.length >= 3 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 20, marginBottom: 32 }}>
              {[leaderboard[1], leaderboard[0], leaderboard[2]].map((s, i) => {
                const heights = [160, 200, 140];
                const colors = ['#c0c0c0', '#ffd700', '#cd7f32'];
                const isMe = s.email === student?.email;
                return (
                  <div key={s._id} style={{ textAlign: 'center', width: 130 }}>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: isMe ? '#1565c0' : colors[i], color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 700, margin: '0 auto 8px', border: isMe ? '3px solid #42a5f5' : 'none' }}>{s.name[0]}</div>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem' }}>{s.name}{isMe ? ' (You)' : ''}</p>
                    <p style={{ color: '#4caf50', fontWeight: 700, fontSize: '0.875rem' }}>{s.points} pts</p>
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
                {leaderboard.map((s) => {
                  const isMe = s.email === student?.email;
                  return (
                    <tr key={s._id} style={{ background: isMe ? '#e3f2fd' : s.rank <= 3 ? '#fffde7' : 'white' }}>
                      <td><span style={{ fontWeight: 700, fontSize: '1.1rem', color: rankColor(s.rank) }}>{rankIcon(s.rank)}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="avatar" style={{ background: isMe ? '#1565c0' : s.rank <= 3 ? '#ff9800' : '#4caf50' }}>{s.name[0]}</div>
                          <span style={{ fontWeight: isMe ? 700 : 600 }}>{s.name}{isMe ? ' 👈 You' : ''}</span>
                        </div>
                      </td>
                      <td>{s.program || s.department?.name || '-'}</td>
                      <td><span className="badge badge-info">Lv. {s.level || 1}</span></td>
                      <td><span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#4caf50' }}>{s.points}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentLeaderboard;
