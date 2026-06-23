import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const TYPES = ['contest', 'hackathon', 'event', 'assessment'];
const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

const typeColors = {
  contest: '#2563eb', hackathon: '#7c3aed', event: '#059669', assessment: '#d97706',
};

const statusColors = {
  upcoming: '#0369a1', ongoing: '#16a34a', completed: '#6b7280', cancelled: '#dc2626',
};

const blankForm = {
  title: '', description: '', type: 'contest', startDate: '', endDate: '', venue: '',
  registrationLink: '', maxParticipants: 0, prizes: '', status: 'upcoming',
  audience: { allStudents: true, departments: [], specificStudents: [] },
  resources: [],
};

const EngagementHub = () => {
  const [activities, setActivities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', search: '' });
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [viewModal, setViewModal] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.status) params.status = filters.status;
      if (filters.search) params.search = filters.search;

      const [aRes, dRes, sRes] = await Promise.all([
        API.get('/engagement/admin/all', { params }),
        API.get('/departments'),
        API.get('/students', { params: { limit: 1000 } }),
      ]);
      setActivities(aRes.data);
      setDepartments(dRes.data);
      setStudents(sRes.data.students || []);
    } catch { }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm(blankForm); setEditId(null); setModal(true); };
  const openEdit = (a) => {
    setForm({
      title: a.title, description: a.description, type: a.type,
      startDate: a.startDate, endDate: a.endDate, venue: a.venue || '',
      registrationLink: a.registrationLink || '', maxParticipants: a.maxParticipants || 0,
      prizes: a.prizes || '', status: a.status,
      audience: {
        allStudents: a.audience?.allStudents ?? true,
        departments: a.audience?.departments?.map((d) => d._id || d) || [],
        specificStudents: a.audience?.specificStudents?.map((s) => s._id || s) || [],
      },
      resources: a.resources || [],
    });
    setEditId(a._id);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await API.put(`/engagement/${editId}`, form);
        toast.success('Activity updated');
      } else {
        await API.post('/engagement', form);
        toast.success('Activity created');
      }
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this activity?')) return;
    try { await API.delete(`/engagement/${id}`); toast.success('Deleted'); fetchData(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleView = async (id) => {
    try {
      const { data } = await API.get(`/engagement/${id}`);
      setViewModal(data);
    } catch { }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setAudience = (k, v) => setForm((f) => ({ ...f, audience: { ...f.audience, [k]: v } }));

  const addResource = () => setForm((f) => ({ ...f, resources: [...f.resources, { label: '', url: '' }] }));
  const updateResource = (i, k, v) => {
    const res = [...form.resources];
    res[i][k] = v;
    setForm((f) => ({ ...f, resources: res }));
  };
  const removeResource = (i) => setForm((f) => ({ ...f, resources: f.resources.filter((_, idx) => idx !== i) }));

  return (
    <div>
      <div className="page-header">
        <div><h1>Engagement Hub</h1><p>Manage contests, hackathons, events & assessments</p></div>
        <button className="btn btn-primary" onClick={openCreate}>+ Create Activity</button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search activities..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            style={{ flex: 1, minWidth: 200, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}
          />
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Types</option>
            {TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {/* Activities Grid */}
      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 }}>
          {activities.map((a) => (
            <div key={a._id} className="card" style={{ borderTop: `4px solid ${typeColors[a.type]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{a.title}</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="badge" style={{ background: typeColors[a.type] + '20', color: typeColors[a.type], fontSize: '0.7rem' }}>{a.type}</span>
                  <span className="badge" style={{ background: statusColors[a.status] + '20', color: statusColors[a.status], fontSize: '0.7rem' }}>{a.status}</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 12, lineHeight: 1.5 }}>{a.description.slice(0, 100)}{a.description.length > 100 ? '...' : ''}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Start Date</p>
                  <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{a.startDate}</p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>End Date</p>
                  <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{a.endDate}</p>
                </div>
              </div>
              <div style={{ background: '#f0f9ff', padding: '8px 10px', borderRadius: 6, marginBottom: 12 }}>
                <p style={{ fontSize: '0.7rem', color: '#0369a1', marginBottom: 2 }}>Audience</p>
                <p style={{ fontWeight: 600, fontSize: '0.8125rem', color: '#0c4a6e' }}>
                  {a.audience?.allStudents ? 'All Students' : `${a.audience?.departments?.length || 0} Dept(s), ${a.audience?.specificStudents?.length || 0} Student(s)`}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleView(a._id)}>View</button>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(a)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a._id)}>Delete</button>
              </div>
            </div>
          ))}
          {activities.length === 0 && <div className="empty-state"><p>No activities found</p></div>}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Activity' : 'Create Activity'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Title *</label><input value={form.title} onChange={(e) => set('title', e.target.value)} required /></div>
              <div className="form-group"><label>Description *</label><textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Type *</label>
                  <select value={form.type} onChange={(e) => set('type', e.target.value)} required>
                    {TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status *</label>
                  <select value={form.status} onChange={(e) => set('status', e.target.value)} required>
                    {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Start Date *</label><input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} required /></div>
                <div className="form-group"><label>End Date *</label><input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} required /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Venue</label><input value={form.venue} onChange={(e) => set('venue', e.target.value)} placeholder="e.g. Auditorium, Online" /></div>
                <div className="form-group"><label>Max Participants (0 = unlimited)</label><input type="number" value={form.maxParticipants} onChange={(e) => set('maxParticipants', Number(e.target.value))} /></div>
              </div>
              <div className="form-group"><label>Registration Link</label><input value={form.registrationLink} onChange={(e) => set('registrationLink', e.target.value)} placeholder="https://..." /></div>
              <div className="form-group"><label>Prizes / Rewards</label><input value={form.prizes} onChange={(e) => set('prizes', e.target.value)} placeholder="e.g. Certificate, Cash Prize" /></div>

              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 16, marginBottom: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>Audience Targeting</p>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.audience.allStudents} onChange={(e) => setAudience('allStudents', e.target.checked)} />
                  <span>Assign to All Students</span>
                </label>
              </div>
              {!form.audience.allStudents && (
                <>
                  <div className="form-group">
                    <label>Departments</label>
                    <select multiple value={form.audience.departments} onChange={(e) => setAudience('departments', Array.from(e.target.selectedOptions, (o) => o.value))} style={{ height: 120 }}>
                      {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Hold Ctrl/Cmd to select multiple</p>
                  </div>
                  <div className="form-group">
                    <label>Specific Students</label>
                    <select multiple value={form.audience.specificStudents} onChange={(e) => setAudience('specificStudents', Array.from(e.target.selectedOptions, (o) => o.value))} style={{ height: 120 }}>
                      {students.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.registerNumber || s.email})</option>)}
                    </select>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Hold Ctrl/Cmd to select multiple</p>
                  </div>
                </>
              )}

              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 16, marginBottom: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>Resources / Attachments</p>
              {form.resources.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input placeholder="Label" value={r.label} onChange={(e) => updateResource(i, 'label', e.target.value)} style={{ flex: 1 }} />
                  <input placeholder="URL" value={r.url} onChange={(e) => updateResource(i, 'url', e.target.value)} style={{ flex: 2 }} />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeResource(i)}>×</button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={addResource}>+ Add Resource</button>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.title}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <span className="badge" style={{ background: typeColors[viewModal.type] + '20', color: typeColors[viewModal.type] }}>{viewModal.type}</span>
              <span className="badge" style={{ background: statusColors[viewModal.status] + '20', color: statusColors[viewModal.status] }}>{viewModal.status}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{viewModal.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                ['Start Date', viewModal.startDate],
                ['End Date', viewModal.endDate],
                ['Venue', viewModal.venue || '—'],
                ['Max Participants', viewModal.maxParticipants || 'Unlimited'],
                ['Prizes', viewModal.prizes || '—'],
                ['Registered', viewModal.participants?.length || 0],
              ].map(([k, v]) => (
                <div key={k} style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>{k}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{v}</p>
                </div>
              ))}
            </div>
            {viewModal.registrationLink && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Registration Link</p>
                <a href={viewModal.registrationLink} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontSize: '0.875rem', wordBreak: 'break-all' }}>{viewModal.registrationLink}</a>
              </div>
            )}
            {viewModal.resources?.length > 0 && (
              <div>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Resources</p>
                {viewModal.resources.map((r, i) => (
                  <div key={i} style={{ marginBottom: 4 }}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>{r.label || r.url}</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EngagementHub;
