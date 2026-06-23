import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaTrophy } from 'react-icons/fa';

const initialForm = { title: '', description: '', category: 'general', startDate: '', endDate: '', maxParticipants: 100, prizes: '', status: 'upcoming' };

const AdminContest = () => {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [resultsModal, setResultsModal] = useState(null);
  const [resultRows, setResultRows] = useState([]);

  const fetchContests = async () => {
    setLoading(true);
    try { const { data } = await API.get('/contest/admin/all'); setContests(data); }
    catch { }
    setLoading(false);
  };

  useEffect(() => { fetchContests(); }, []);

  const openEdit = (c) => {
    setForm({ title: c.title, description: c.description, category: c.category, startDate: c.startDate, endDate: c.endDate, maxParticipants: c.maxParticipants, prizes: c.prizes, status: c.status });
    setEditId(c._id); setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await API.put(`/contest/${editId}`, form); toast.success('Contest updated'); }
      else { await API.post('/contest', form); toast.success('Contest created'); }
      setModal(false); setEditId(null); setForm(initialForm); fetchContests();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contest?')) return;
    try { await API.delete(`/contest/${id}`); toast.success('Deleted'); fetchContests(); }
    catch { toast.error('Failed to delete'); }
  };

  const openResults = (c) => {
    setResultsModal(c);
    setResultRows(c.participants?.map((p, i) => ({ student: p._id, name: p.name, rank: i + 1, score: 0, remarks: '' })) || []);
  };

  const handlePublishResults = async () => {
    try {
      await API.put(`/contest/${resultsModal._id}/results`, { results: resultRows.map(({ name, ...r }) => r) });
      toast.success('Results published!');
      setResultsModal(null);
      fetchContests();
    } catch { toast.error('Failed to publish results'); }
  };

  const statusColor = { upcoming: '#2196f3', active: '#4caf50', completed: '#9c27b0' };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Contest Management</h1><p>Create and manage contests</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(initialForm); setEditId(null); setModal(true); }}><FaPlus /> New Contest</button>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
          {contests.map((c) => (
            <div key={c._id} className="card" style={{ borderTop: `4px solid ${statusColor[c.status]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3 style={{ fontWeight: 700 }}>{c.title}</h3>
                <span className="badge" style={{ background: statusColor[c.status] + '20', color: statusColor[c.status] }}>{c.status}</span>
              </div>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 12 }}>{c.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                {[['📅 Start', c.startDate], ['🏁 End', c.endDate], ['👥 Registered', c.participants?.length || 0], ['🎁 Prizes', c.prizes || '-']].map(([k, v]) => (
                  <div key={k} style={{ background: '#f7fafc', padding: '8px 10px', borderRadius: 6 }}>
                    <p style={{ fontSize: '0.75rem', color: '#718096' }}>{k}</p>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{v}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(c)}><FaEdit /> Edit</button>
                {c.status !== 'completed' && c.participants?.length > 0 && (
                  <button className="btn btn-sm" style={{ background: '#9c27b0', color: 'white', flex: 1 }} onClick={() => openResults(c)}><FaTrophy /> Results</button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Contest' : 'New Contest'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Start Date</label><input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></div>
                <div className="form-group"><label>End Date</label><input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></div>
                <div className="form-group"><label>Max Participants</label><input type="number" value={form.maxParticipants} onChange={(e) => setForm({ ...form, maxParticipants: Number(e.target.value) })} /></div>
                <div className="form-group"><label>Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Category</label><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div className="form-group"><label>Prizes</label><input value={form.prizes} onChange={(e) => setForm({ ...form, prizes: e.target.value })} placeholder="e.g. 1st: Certificate, 2nd: Badge" /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resultsModal && (
        <div className="modal-overlay" onClick={() => setResultsModal(null)}>
          <div className="modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Publish Results - {resultsModal.title}</h2>
              <button className="modal-close" onClick={() => setResultsModal(null)}>×</button>
            </div>
            <table>
              <thead><tr><th>Student</th><th>Rank</th><th>Score</th><th>Remarks</th></tr></thead>
              <tbody>
                {resultRows.map((r, i) => (
                  <tr key={r.student}>
                    <td style={{ fontWeight: 600 }}>{r.name}</td>
                    <td><input type="number" value={r.rank} onChange={(e) => { const rows = [...resultRows]; rows[i].rank = Number(e.target.value); setResultRows(rows); }} style={{ width: 70 }} /></td>
                    <td><input type="number" value={r.score} onChange={(e) => { const rows = [...resultRows]; rows[i].score = Number(e.target.value); setResultRows(rows); }} style={{ width: 80 }} /></td>
                    <td><input value={r.remarks} onChange={(e) => { const rows = [...resultRows]; rows[i].remarks = e.target.value; setResultRows(rows); }} style={{ width: 120 }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-primary" onClick={handlePublishResults}><FaTrophy /> Publish Results</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContest;
