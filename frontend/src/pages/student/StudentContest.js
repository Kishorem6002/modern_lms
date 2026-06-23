import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { FaTrophy } from 'react-icons/fa';

const StudentContest = () => {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchContests = async () => {
    setLoading(true);
    try { const { data } = await API.get('/contest'); setContests(data); }
    catch { toast.error('Failed to load contests'); }
    setLoading(false);
  };

  useEffect(() => { fetchContests(); }, []);

  const handleRegister = async (id) => {
    try {
      await API.post(`/contest/${id}/register`);
      toast.success('Registered successfully!');
      fetchContests();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to register'); }
  };

  const statusColor = { upcoming: '#2196f3', active: '#4caf50', completed: '#9c27b0' };

  return (
    <div>
      <div className="page-header"><h1>Contests 🏆</h1><p>Participate in contests and view results</p></div>
      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {contests.map((c) => (
            <div key={c._id} className="card" style={{ borderTop: `4px solid ${statusColor[c.status]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3 style={{ fontWeight: 700 }}>{c.title}</h3>
                <span className="badge" style={{ background: statusColor[c.status] + '20', color: statusColor[c.status] }}>{c.status}</span>
              </div>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 12 }}>{c.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                {[['📅 Start', c.startDate], ['🏁 End', c.endDate], ['👥 Participants', c.participants?.length || 0], ['🎁 Prizes', c.prizes || '-']].map(([k, v]) => (
                  <div key={k} style={{ background: '#f7fafc', padding: '8px 10px', borderRadius: 6 }}>
                    <p style={{ fontSize: '0.75rem', color: '#718096' }}>{k}</p>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{v}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {c.status !== 'completed' && (
                  <button className="btn btn-sm" style={{ background: '#1565c0', color: 'white', flex: 1 }} onClick={() => handleRegister(c._id)}>Register</button>
                )}
                {c.status === 'completed' && c.results?.length > 0 && (
                  <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => setSelected(c)}>View Results</button>
                )}
              </div>
            </div>
          ))}
          {contests.length === 0 && <div className="empty-state"><FaTrophy style={{ fontSize: '3rem', color: '#cbd5e0' }} /><p style={{ marginTop: 12 }}>No contests available</p></div>}
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selected.title} - Results</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <table>
              <thead><tr><th>Rank</th><th>Student</th><th>Score</th><th>Remarks</th></tr></thead>
              <tbody>
                {selected.results.map((r) => (
                  <tr key={r._id}>
                    <td><span style={{ fontWeight: 700, color: r.rank <= 3 ? '#ff9800' : '#718096' }}>#{r.rank}</span></td>
                    <td>{r.student?.name || '-'}</td>
                    <td><span style={{ fontWeight: 700, color: '#4caf50' }}>{r.score}</span></td>
                    <td style={{ color: '#718096', fontSize: '0.85rem' }}>{r.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentContest;
