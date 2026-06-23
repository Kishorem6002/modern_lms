// ═══════════════════════════════════════════════════════════
// ADMIN CODING CHALLENGES - ERP LEVEL (UPGRADED)
// Features: Multi-Platform Support, Audience Targeting, Submissions
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const PLATFORMS = [
  { value: 'leetcode', label: 'LeetCode', color: '#FFA116', icon: '🟠' },
  { value: 'hackerrank', label: 'HackerRank', color: '#00EA64', icon: '🟢' },
  { value: 'codechef', label: 'CodeChef', color: '#5B4638', icon: '🟤' },
  { value: 'codeforces', label: 'Codeforces', color: '#1F8ACB', icon: '🔵' },
  { value: 'geeksforgeeks', label: 'GeeksforGeeks', color: '#2F8D46', icon: '🟢' },
  { value: 'custom', label: 'Custom Problem', color: '#7c3aed', icon: '🟣' },
  { value: 'other', label: 'Other Platform', color: '#64748b', icon: '⚪' },
];

const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
const CHALLENGE_TYPES = ['coding', 'quiz', 'project', 'general'];

const blankForm = {
  title: '', description: '', challengeType: 'coding', platform: 'leetcode',
  platformUrl: '', problemId: '', difficulty: 'medium', category: 'algorithms',
  tags: [], points: 100, badge: '', reward: '', level: 1,
  startDate: '', endDate: '', timeLimit: 0,
  audience: { allStudents: true, departments: [], specificStudents: [], academicYears: [], semesters: [] },
  resources: [], hints: [], isActive: true, isPublished: true,
};

const AdminChallenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ challengeType: '', platform: '', difficulty: '', search: '' });
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [tagInput, setTagInput] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.challengeType) params.challengeType = filters.challengeType;
      if (filters.platform) params.platform = filters.platform;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      if (filters.search) params.search = filters.search;

      const [cRes, dRes] = await Promise.all([
        API.get('/challenges', { params }),
        API.get('/departments'),
      ]);
      setChallenges(cRes.data);
      setDepartments(dRes.data);
    } catch { }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm(blankForm); setEditId(null); setModal(true); };
  const openEdit = (c) => {
    setForm({
      title: c.title, description: c.description, challengeType: c.challengeType,
      platform: c.platform, platformUrl: c.platformUrl || '', problemId: c.problemId || '',
      difficulty: c.difficulty, category: c.category, tags: c.tags || [],
      points: c.points, badge: c.badge || '', reward: c.reward || '', level: c.level,
      startDate: c.startDate || '', endDate: c.endDate || '', timeLimit: c.timeLimit || 0,
      audience: {
        allStudents: c.audience?.allStudents ?? true,
        departments: c.audience?.departments?.map((d) => d._id || d) || [],
        specificStudents: c.audience?.specificStudents?.map((s) => s._id || s) || [],
        academicYears: c.audience?.academicYears || [],
        semesters: c.audience?.semesters || [],
      },
      resources: c.resources || [], hints: c.hints || [],
      isActive: c.isActive, isPublished: c.isPublished,
    });
    setEditId(c._id);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await API.put(`/challenges/${editId}`, form);
        toast.success('Challenge updated');
      } else {
        await API.post('/challenges', form);
        toast.success('Challenge created');
      }
      setModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this challenge?')) return;
    try { await API.delete(`/challenges/${id}`); toast.success('Deleted'); fetchData(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleView = async (id) => {
    try {
      const { data } = await API.get(`/challenges/${id}`);
      setViewModal(data);
    } catch { }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setAudience = (k, v) => setForm((f) => ({ ...f, audience: { ...f.audience, [k]: v } }));

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm((f) => ({ ...f, tags: [...f.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };
  const removeTag = (tag) => setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));

  const addResource = () => setForm((f) => ({ ...f, resources: [...f.resources, { label: '', url: '' }] }));
  const updateResource = (i, k, v) => {
    const res = [...form.resources];
    res[i][k] = v;
    setForm((f) => ({ ...f, resources: res }));
  };
  const removeResource = (i) => setForm((f) => ({ ...f, resources: f.resources.filter((_, idx) => idx !== i) }));

  const addHint = () => setForm((f) => ({ ...f, hints: [...f.hints, ''] }));
  const updateHint = (i, v) => {
    const hints = [...form.hints];
    hints[i] = v;
    setForm((f) => ({ ...f, hints }));
  };
  const removeHint = (i) => setForm((f) => ({ ...f, hints: f.hints.filter((_, idx) => idx !== i) }));

  const getPlatformInfo = (platform) => PLATFORMS.find((p) => p.value === platform) || PLATFORMS[0];

  const difficultyColors = { easy: '#059669', medium: '#d97706', hard: '#dc2626', expert: '#7c3aed' };

  return (
    <div>
      <div className="page-header">
        <div><h1>Coding Challenges</h1><p>Manage coding challenges from various platforms</p></div>
        <button className="btn btn-primary" onClick={openCreate}>+ Create Challenge</button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search challenges..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            style={{ flex: 1, minWidth: 200, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}
          />
          <select value={filters.challengeType} onChange={(e) => setFilters({ ...filters, challengeType: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Types</option>
            {CHALLENGE_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={filters.platform} onChange={(e) => setFilters({ ...filters, platform: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Platforms</option>
            {PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.icon} {p.label}</option>)}
          </select>
          <select value={filters.difficulty} onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Difficulties</option>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {/* Challenges Grid */}
      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 20 }}>
          {challenges.map((c) => {
            const platformInfo = getPlatformInfo(c.platform);
            return (
              <div key={c._id} className="card" style={{ borderTop: `4px solid ${platformInfo.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{c.title}</h3>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className="badge" style={{ background: platformInfo.color + '20', color: platformInfo.color, fontSize: '0.7rem' }}>
                      {platformInfo.icon} {platformInfo.label}
                    </span>
                    <span className="badge" style={{ background: difficultyColors[c.difficulty] + '20', color: difficultyColors[c.difficulty], fontSize: '0.7rem' }}>
                      {c.difficulty}
                    </span>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 12, lineHeight: 1.5 }}>
                  {c.description.slice(0, 100)}{c.description.length > 100 ? '...' : ''}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                  <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Points</p>
                    <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>🏆 {c.points}</p>
                  </div>
                  <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Submissions</p>
                    <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>📝 {c.submissions?.length || 0}</p>
                  </div>
                </div>
                {c.platformUrl && (
                  <a href={c.platformUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: 'var(--accent)', fontSize: '0.8125rem', marginBottom: 12, textDecoration: 'none' }}>
                    🔗 View on {platformInfo.label}
                  </a>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleView(c._id)}>View</button>
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(c)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Delete</button>
                </div>
              </div>
            );
          })}
          {challenges.length === 0 && <div className="empty-state"><p>No challenges found</p></div>}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 720, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Challenge' : 'Create Challenge'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Title *</label><input value={form.title} onChange={(e) => set('title', e.target.value)} required /></div>
              <div className="form-group"><label>Description *</label><textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} required /></div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Challenge Type *</label>
                  <select value={form.challengeType} onChange={(e) => set('challengeType', e.target.value)} required>
                    {CHALLENGE_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Platform *</label>
                  <select value={form.platform} onChange={(e) => set('platform', e.target.value)} required>
                    {PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.icon} {p.label}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Platform URL</label><input value={form.platformUrl} onChange={(e) => set('platformUrl', e.target.value)} placeholder="https://leetcode.com/problems/..." /></div>
                <div className="form-group"><label>Problem ID</label><input value={form.problemId} onChange={(e) => set('problemId', e.target.value)} placeholder="e.g. 1" /></div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Difficulty *</label>
                  <select value={form.difficulty} onChange={(e) => set('difficulty', e.target.value)} required>
                    {DIFFICULTIES.map((d) => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Points</label><input type="number" value={form.points} onChange={(e) => set('points', Number(e.target.value))} /></div>
                <div className="form-group"><label>Level</label><input type="number" value={form.level} onChange={(e) => set('level', Number(e.target.value))} /></div>
              </div>

              <div className="form-group"><label>Category</label><input value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="e.g. algorithms, data-structures" /></div>

              <div className="form-group">
                <label>Tags</label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  {form.tags.map((tag) => (
                    <span key={tag} className="badge" style={{ background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: 0, marginLeft: 4 }}>×</button>
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} placeholder="Add tag..." style={{ flex: 1 }} />
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addTag}>Add</button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Start Date</label><input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} /></div>
                <div className="form-group"><label>End Date</label><input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} /></div>
                <div className="form-group"><label>Time Limit (min)</label><input type="number" value={form.timeLimit} onChange={(e) => set('timeLimit', Number(e.target.value))} placeholder="0 = no limit" /></div>
              </div>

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
                    <select multiple value={form.audience.departments} onChange={(e) => setAudience('departments', Array.from(e.target.selectedOptions, (o) => o.value))} style={{ height: 100 }}>
                      {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label>Academic Years</label>
                      <select multiple value={form.audience.academicYears} onChange={(e) => setAudience('academicYears', Array.from(e.target.selectedOptions, (o) => o.value))} style={{ height: 80 }}>
                        {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Semesters</label>
                      <select multiple value={form.audience.semesters} onChange={(e) => setAudience('semesters', Array.from(e.target.selectedOptions, (o) => o.value))} style={{ height: 80 }}>
                        {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => <option key={s} value={s}>Sem {s}</option>)}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 16, marginBottom: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>Resources</p>
              {form.resources.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input placeholder="Label" value={r.label} onChange={(e) => updateResource(i, 'label', e.target.value)} style={{ flex: 1 }} />
                  <input placeholder="URL" value={r.url} onChange={(e) => updateResource(i, 'url', e.target.value)} style={{ flex: 2 }} />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeResource(i)}>×</button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={addResource}>+ Add Resource</button>

              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 16, marginBottom: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>Hints</p>
              {form.hints.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input placeholder={`Hint ${i + 1}`} value={h} onChange={(e) => updateHint(i, e.target.value)} style={{ flex: 1 }} />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeHint(i)}>×</button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={addHint}>+ Add Hint</button>

              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
                  <span>Active</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />
                  <span>Published</span>
                </label>
              </div>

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
          <div className="modal" style={{ maxWidth: 700 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.title}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: getPlatformInfo(viewModal.platform).color + '20', color: getPlatformInfo(viewModal.platform).color }}>
                {getPlatformInfo(viewModal.platform).icon} {getPlatformInfo(viewModal.platform).label}
              </span>
              <span className="badge" style={{ background: difficultyColors[viewModal.difficulty] + '20', color: difficultyColors[viewModal.difficulty] }}>
                {viewModal.difficulty}
              </span>
              <span className="badge">{viewModal.category}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{viewModal.description}</p>
            {viewModal.tags?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Tags</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {viewModal.tags.map((tag) => <span key={tag} className="badge" style={{ background: '#f1f5f9' }}>{tag}</span>)}
                </div>
              </div>
            )}
            {viewModal.platformUrl && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Problem Link</p>
                <a href={viewModal.platformUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontSize: '0.875rem', wordBreak: 'break-all' }}>{viewModal.platformUrl}</a>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                ['Points', `🏆 ${viewModal.points}`],
                ['Level', `⭐ ${viewModal.level}`],
                ['Time Limit', viewModal.timeLimit ? `${viewModal.timeLimit} min` : 'No limit'],
                ['Submissions', viewModal.submissions?.length || 0],
              ].map(([k, v]) => (
                <div key={k} style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>{k}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{v}</p>
                </div>
              ))}
            </div>
            {viewModal.resources?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Resources</p>
                {viewModal.resources.map((r, i) => (
                  <div key={i} style={{ marginBottom: 4 }}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>{r.label || r.url}</a>
                  </div>
                ))}
              </div>
            )}
            {viewModal.hints?.length > 0 && (
              <div>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Hints</p>
                {viewModal.hints.map((h, i) => (
                  <p key={i} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 4 }}>💡 {h}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChallenges;
