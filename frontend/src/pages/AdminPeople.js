import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

// ── Students sub-component ────────────────────────────────────────────────────
const StudentsTab = () => {
  const [students, setStudents] = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);
  const [view, setView]         = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const { data } = await API.get('/students', { params });
      setStudents(data.students || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch { }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleView = async (id) => {
    try { const { data } = await API.get(`/students/${id}`); setView(data); }
    catch { toast.error('Failed to load student'); }
  };

  return (
    <div>
      {/* Search */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <div className="search-input-wrap" style={{ flex: 1, maxWidth: 320 }}>
          <SearchIcon />
          <input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <span style={{ alignSelf: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          {total} students
        </span>
      </div>

      {loading ? <div className="loading">Loading students...</div> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Reg. Number</th>
                <th>Department</th>
                <th>Program</th>
                <th>Batch</th>
                <th>Semester</th>
                <th>Points</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr><td colSpan={9} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No students found</td></tr>
              )}
              {students.map((s) => (
                <tr key={s._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem', borderRadius: 6 }}>
                        {s.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</p>
                        <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.875rem', fontFamily: 'monospace', color: '#475569' }}>{s.registerNumber || '—'}</td>
                  <td><span className="badge badge-primary">{typeof s.department === 'object' ? s.department?.name : s.department || '—'}</span></td>
                  <td style={{ fontSize: '0.875rem' }}>{s.program || '—'}</td>
                  <td style={{ fontSize: '0.875rem', color: '#475569' }}>{s.batch || '—'}</td>
                  <td style={{ fontSize: '0.875rem' }}>{s.semester ? `Sem ${s.semester}` : '—'}</td>
                  <td style={{ fontSize: '0.875rem', fontWeight: 600, color: '#7c3aed' }}>{s.points || 0}</td>
                  <td><span className={`badge badge-${s.status === 'active' ? 'success' : 'secondary'}`}>{s.status}</span></td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleView(s._id)} title="View Details">
                      <EyeIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
        <button onClick={() => setPage((p) => p - 1)} disabled={page === 1}>← Prev</button>
        {Array.from({ length: pages }, (_, i) => (
          <button key={i + 1} className={page === i + 1 ? 'active' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>
        ))}
        <button onClick={() => setPage((p) => p + 1)} disabled={page === pages}>Next →</button>
      </div>

      {/* View Modal */}
      {view && (
        <div className="modal-overlay" onClick={() => setView(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Student Details</h2>
              <button className="modal-close" onClick={() => setView(null)}>×</button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 56, height: 56, borderRadius: 10, background: '#1e3a5f', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700 }}>
                {view.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: '1rem' }}>{view.name}</p>
                <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{view.email}</p>
                <span className={`badge badge-${view.status === 'active' ? 'success' : 'secondary'}`} style={{ marginTop: 4 }}>{view.status}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
              {[
                ['Register No.',  view.registerNumber],
                ['Department',    typeof view.department === 'object' ? view.department?.name : view.department],
                ['Program',       view.program],
                ['Batch',         view.batch],
                ['Academic Year', view.academicYear],
                ['Semester',      view.semester ? `Semester ${view.semester}` : null],
                ['Phone',         view.phone],
                ['Gender',        view.gender],
                ['Eco Points',    view.points],
                ['Activities',    view.completedActivities?.length ?? 0],
                ['Joined',        view.createdAt ? new Date(view.createdAt).toLocaleDateString('en-IN') : '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 6, border: '1px solid #f1f5f9' }}>
                  <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: 2 }}>{v || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Faculty sub-component ─────────────────────────────────────────────────────
const FacultyTab = () => {
  const [faculty, setFaculty]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [view, setView]         = useState(null);

  useEffect(() => {
    API.get('/faculty')
      .then(({ data }) => setFaculty(Array.isArray(data) ? data : []))
      .catch(() => toast.error('Failed to load faculty'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = faculty.filter((f) =>
    !search ||
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Search */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <div className="search-input-wrap" style={{ flex: 1, maxWidth: 320 }}>
          <SearchIcon />
          <input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span style={{ alignSelf: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          {filtered.length} faculty members
        </span>
      </div>

      {loading ? <div className="loading">Loading faculty...</div> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Faculty</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No faculty found</td></tr>
              )}
              {filtered.map((f, i) => (
                <tr key={f._id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem', borderRadius: 6, background: '#7c3aed' }}>
                        {f.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{f.name}</p>
                        <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{f.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.875rem', fontFamily: 'monospace', color: '#475569' }}>{f.employeeId || '—'}</td>
                  <td><span className="badge badge-info">{f.department?.name || '—'}</span></td>
                  <td style={{ fontSize: '0.875rem' }}>{f.designation || '—'}</td>
                  <td style={{ fontSize: '0.875rem', color: '#475569' }}>{f.phone || '—'}</td>
                  <td><span className={`badge badge-${f.status === 'active' ? 'success' : 'secondary'}`}>{f.status}</span></td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => setView(f)} title="View Details">
                      <EyeIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Modal */}
      {view && (
        <div className="modal-overlay" onClick={() => setView(null)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Faculty Details</h2>
              <button className="modal-close" onClick={() => setView(null)}>×</button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 56, height: 56, borderRadius: 10, background: '#7c3aed', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700 }}>
                {view.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: '1rem' }}>{view.name}</p>
                <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{view.email}</p>
                <span className={`badge badge-${view.status === 'active' ? 'success' : 'secondary'}`} style={{ marginTop: 4 }}>{view.status}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
              {[
                ['Employee ID',  view.employeeId],
                ['Department',   view.department?.name || view.department],
                ['Designation',  view.designation],
                ['Phone',        view.phone],
                ['Subjects',     view.subjects?.join(', ')],
                ['Joined',       view.createdAt ? new Date(view.createdAt).toLocaleDateString('en-IN') : '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 6, border: '1px solid #f1f5f9' }}>
                  <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: 2 }}>{v || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const AdminPeople = () => {
  const [tab, setTab] = useState('students');

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>People</h1>
          <p>View all students and faculty members</p>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid var(--border)', marginBottom: 24 }}>
        {[
          { id: 'students', label: '🎓 Students' },
          { id: 'faculty',  label: '👨‍🏫 Faculty' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '10px 28px',
              border: 'none',
              background: 'transparent',
              fontWeight: tab === t.id ? 700 : 500,
              fontSize: '0.9375rem',
              color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)',
              borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
              marginBottom: -2,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">
        {tab === 'students' ? <StudentsTab /> : <FacultyTab />}
      </div>
    </div>
  );
};

// ── Icons ─────────────────────────────────────────────────────────────────────
function SearchIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
}
function EyeIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
}

export default AdminPeople;
