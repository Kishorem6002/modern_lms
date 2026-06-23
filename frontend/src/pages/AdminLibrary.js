import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaFilePdf, FaVideo, FaLink, FaFileAlt } from 'react-icons/fa';

const initialForm = { title: '', description: '', type: 'pdf', url: '', subject: '', tags: '', isPublished: true };
const typeIcon = { pdf: <FaFilePdf />, video: <FaVideo />, link: <FaLink />, document: <FaFileAlt /> };
const typeColor = { pdf: '#f44336', video: '#9c27b0', link: '#2196f3', document: '#ff9800' };

const AdminLibrary = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [typeFilter, setTypeFilter] = useState('');

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try { const { data } = await API.get('/library', { params: { type: typeFilter } }); setResources(data); }
    catch { }
    setLoading(false);
  }, [typeFilter]);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const openEdit = (r) => {
    setForm({ title: r.title, description: r.description, type: r.type, url: r.url, subject: r.subject, tags: r.tags?.join(', ') || '', isPublished: r.isPublished });
    setEditId(r._id); setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
    try {
      if (editId) { await API.put(`/library/${editId}`, payload); toast.success('Resource updated'); }
      else { await API.post('/library', payload); toast.success('Resource added'); }
      setModal(false); setEditId(null); setForm(initialForm); fetchResources();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    try { await API.delete(`/library/${id}`); toast.success('Deleted'); fetchResources(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Library Management</h1><p>Manage digital learning resources</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(initialForm); setEditId(null); setModal(true); }}><FaPlus /> Add Resource</button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {['', 'pdf', 'video', 'link', 'document'].map((t) => (
          <button key={t} className={`btn btn-sm ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTypeFilter(t)}>
            {t === '' ? 'All' : t.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {resources.map((r) => (
            <div key={r._id} className="card" style={{ borderTop: `4px solid ${typeColor[r.type]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ color: typeColor[r.type], fontSize: '1.3rem' }}>{typeIcon[r.type]}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className={`badge badge-${r.isPublished ? 'success' : 'secondary'}`}>{r.isPublished ? 'Published' : 'Draft'}</span>
                  <span className="badge badge-info">{r.type.toUpperCase()}</span>
                </div>
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 6, fontSize: '1rem' }}>{r.title}</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 8 }}>{r.description}</p>
              {r.subject && <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginBottom: 8 }}>📂 {r.subject}</p>}
              <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginBottom: 12 }}>📥 {r.downloads} accesses</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(r)}><FaEdit /> Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Resource' : 'Add Resource'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group"><label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="pdf">PDF</option>
                  <option value="video">Video</option>
                  <option value="link">Link</option>
                  <option value="document">Document</option>
                </select>
              </div>
              <div className="form-group"><label>URL / Link</label><input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." required /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Subject</label><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
                <div className="form-group"><label>Tags (comma separated)</label><input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} style={{ width: 'auto' }} />
                  Published
                </label>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLibrary;
