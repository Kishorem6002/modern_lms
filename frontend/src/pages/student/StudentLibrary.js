import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { FaFilePdf, FaVideo, FaLink, FaFileAlt, FaSearch, FaDownload } from 'react-icons/fa';

const typeIcon = { pdf: <FaFilePdf />, video: <FaVideo />, link: <FaLink />, document: <FaFileAlt /> };
const typeColor = { pdf: '#f44336', video: '#9c27b0', link: '#2196f3', document: '#ff9800' };

const StudentLibrary = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/library', { params: { search, type: typeFilter } });
      setResources(data);
    } catch { toast.error('Failed to load resources'); }
    setLoading(false);
  }, [typeFilter, search]);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const handleSearch = (e) => { e.preventDefault(); fetchResources(); };

  const handleAccess = async (resource) => {
    try {
      await API.post(`/library/${resource._id}/download`);
      window.open(resource.url, '_blank');
    } catch { window.open(resource.url, '_blank'); }
  };

  return (
    <div>
      <div className="page-header"><h1>Library 📚</h1><p>Access digital learning resources</p></div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        {['', 'pdf', 'video', 'link', 'document'].map((t) => (
          <button key={t} className={`btn btn-sm ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTypeFilter(t)}>
            {t === '' ? 'All' : t.toUpperCase()}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
          <FaSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#a0aec0' }} />
          <input placeholder="Search resources..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {resources.map((r) => (
            <div key={r._id} className="card" style={{ borderTop: `4px solid ${typeColor[r.type]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ color: typeColor[r.type], fontSize: '1.3rem' }}>{typeIcon[r.type]}</span>
                <span className="badge badge-info">{r.type.toUpperCase()}</span>
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 6, fontSize: '1rem' }}>{r.title}</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 10 }}>{r.description}</p>
              {r.subject && <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginBottom: 8 }}>📂 {r.subject}</p>}
              {r.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                  {r.tags.map((t) => <span key={t} className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>#{t}</span>)}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#a0aec0', fontSize: '0.8rem' }}><FaDownload style={{ marginRight: 4 }} />{r.downloads} accesses</span>
                <button className="btn btn-sm" style={{ background: typeColor[r.type], color: 'white' }} onClick={() => handleAccess(r)}>
                  {r.type === 'video' ? '▶ Watch' : '📥 Open'}
                </button>
              </div>
            </div>
          ))}
          {resources.length === 0 && <div className="empty-state"><p>No resources found</p></div>}
        </div>
      )}
    </div>
  );
};

export default StudentLibrary;
