import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { FaPlus, FaEdit, FaTrash, FaBook, FaVideo, FaQuestionCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const initialForm = { title: '', type: 'article', description: '', url: '', body: '', tags: '', isPublished: true };

const typeIcon = { article: <FaBook />, video: <FaVideo />, quiz: <FaQuestionCircle /> };
const typeColor = { article: '#2196f3', video: '#f44336', quiz: '#9c27b0' };

const Content = () => {
  const [content, setContent] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchContent = useCallback(async () => {
    setLoading(true);
    try { const { data } = await API.get('/content', { params: { type: typeFilter } }); setContent(data); }
    catch { }
    setLoading(false);
  }, [typeFilter]);

  useEffect(() => { fetchContent(); }, [fetchContent]);

  const openAdd = () => { setForm(initialForm); setEditId(null); setModal(true); };
  const openEdit = (c) => { setForm({ title: c.title, type: c.type, description: c.description || '', url: c.url || '', body: c.body || '', tags: c.tags?.join(', ') || '', isPublished: c.isPublished }); setEditId(c._id); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
    try {
      if (editId) { await API.put(`/content/${editId}`, payload); toast.success('Content updated'); }
      else { await API.post('/content', payload); toast.success('Content added'); }
      setModal(false); fetchContent();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this content?')) return;
    try { await API.delete(`/content/${id}`); toast.success('Deleted'); fetchContent(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Content Management</h1><p>Manage learning materials, videos, and quizzes</p></div>
        <button className="btn btn-primary" onClick={openAdd}><FaPlus /> Add Content</button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {['', 'article', 'video', 'quiz'].map((t) => (
          <button key={t} className={`btn ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTypeFilter(t)}>
            {t === '' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {content.map((c) => (
            <div key={c._id} className="card" style={{ borderTop: `4px solid ${typeColor[c.type]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ color: typeColor[c.type], fontSize: '1.2rem' }}>{typeIcon[c.type]}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className={`badge badge-${c.isPublished ? 'success' : 'secondary'}`}>{c.isPublished ? 'Published' : 'Draft'}</span>
                  <span className="badge badge-info">{c.type}</span>
                </div>
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 8, fontSize: '1rem' }}>{c.title}</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 12 }}>{c.description}</p>
              {c.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                  {c.tags.map((t) => <span key={t} className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>#{t}</span>)}
                </div>
              )}
              {c.type === 'quiz' && <p style={{ color: '#718096', fontSize: '0.8rem', marginBottom: 12 }}>📝 {c.quizQuestions?.length || 0} questions</p>}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(c)}><FaEdit /> Edit</button>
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
              <h2>{editId ? 'Edit Content' : 'Add Content'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="article">Article</option>
                  <option value="video">Video</option>
                  <option value="quiz">Quiz</option>
                </select>
              </div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
              {form.type === 'video' && <div className="form-group"><label>Video URL</label><input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></div>}
              {form.type === 'article' && <div className="form-group"><label>Body</label><textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} /></div>}
              <div className="form-group"><label>Tags (comma separated)</label><input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="recycling, environment" /></div>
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

export default Content;
