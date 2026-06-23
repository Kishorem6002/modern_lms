import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const blank = { name: '', code: '', programs: '', description: '' };

const AdminDepartments = () => {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  const fetchDepts = async () => {
    try { const { data } = await API.get('/departments'); setDepts(data); }
    catch (err) { toast.error('Failed to load departments'); }
    setLoading(false);
  };

  useEffect(() => { fetchDepts(); }, []);

  const openCreate = () => { setEditing(null); setForm(blank); setModal(true); };
  const openEdit = (d) => { setEditing(d); setForm({ ...d, programs: d.programs?.join(', ') || '' }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, programs: form.programs.split(',').map((p) => p.trim()).filter(Boolean) };
    try {
      if (editing) { await API.put(`/departments/${editing._id}`, payload); toast.success('Updated'); }
      else { await API.post('/departments', payload); toast.success('Created'); }
      setModal(false);
      fetchDepts();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try { await API.delete(`/departments/${id}`); toast.success('Deleted'); fetchDepts(); }
    catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Departments</h1><p>{depts.length} departments</p></div>
        <button onClick={openCreate} className="btn" style={{ background: '#1565c0', color: 'white' }}>+ Add Department</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {depts.map((d) => (
          <div key={d._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{d.name}</h3>
                <span className="badge badge-secondary" style={{ marginTop: 4 }}>{d.code}</span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => openEdit(d)} className="btn btn-secondary btn-sm">Edit</button>
                <button onClick={() => handleDelete(d._id)} className="btn btn-sm" style={{ background: '#fee2e2', color: '#dc2626' }}>Delete</button>
              </div>
            </div>
            {d.description && <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 8 }}>{d.description}</p>}
            {d.programs?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {d.programs.map((p) => <span key={p} style={{ background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 500 }}>{p}</span>)}
              </div>
            )}
          </div>
        ))}
        {depts.length === 0 && <div className="empty-state"><p>No departments yet</p></div>}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Department' : 'Add Department'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label>Department Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label>Code</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CS, EC, ME" required /></div>
              <div className="form-group"><label>Programs (comma-separated)</label><input value={form.programs} onChange={(e) => setForm({ ...form, programs: e.target.value })} placeholder="B.Tech, M.Tech, MBA" /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn" style={{ background: '#1565c0', color: 'white' }} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDepartments;
