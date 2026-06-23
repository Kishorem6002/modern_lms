// ═══════════════════════════════════════════════════════════
// STUDENT CODING CHALLENGES - ERP LEVEL (NEW)
// Features: View Assigned Challenges, Submit Solutions, Track Progress
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const PLATFORMS = {
  leetcode: { label: 'LeetCode', color: '#FFA116', icon: '🟠' },
  hackerrank: { label: 'HackerRank', color: '#00EA64', icon: '🟢' },
  codechef: { label: 'CodeChef', color: '#5B4638', icon: '🟤' },
  codeforces: { label: 'Codeforces', color: '#1F8ACB', icon: '🔵' },
  geeksforgeeks: { label: 'GeeksforGeeks', color: '#2F8D46', icon: '🟢' },
  custom: { label: 'Custom Problem', color: '#7c3aed', icon: '🟣' },
  other: { label: 'Other Platform', color: '#64748b', icon: '⚪' },
};

const difficultyColors = { easy: '#059669', medium: '#d97706', hard: '#dc2626', expert: '#7c3aed' };

const StudentChallenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ platform: '', difficulty: '', status: '' });
  const [viewModal, setViewModal] = useState(null);
  const [submitModal, setSubmitModal] = useState(null);
  const [submitForm, setSubmitForm] = useState({ platformSubmissionUrl: '', screenshotUrl: '', remarks: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.platform) params.platform = filters.platform;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      if (filters.status) params.status = filters.status;

      const { data } = await API.get('/challenges/student/my-challenges', { params });
      setChallenges(data);
    } catch { toast.error('Failed to load challenges'); }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchChallenges(); }, [fetchChallenges]);

  const handleView = async (challenge) => {
    setViewModal(challenge);
  };

  const openSubmit = (challenge) => {
    setSubmitModal(challenge);
    setSubmitForm({
      platformSubmissionUrl: challenge.mySubmission?.platformSubmissionUrl || '',
      screenshotUrl: challenge.mySubmission?.screenshotUrl || '',
      remarks: challenge.mySubmission?.remarks || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post(`/challenges/${submitModal._id}/submit`, submitForm);
      toast.success('Submission recorded successfully');
      setSubmitModal(null);
      fetchChallenges();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit'); }
    setSubmitting(false);
  };

  const getPlatformInfo = (platform) => PLATFORMS[platform] || PLATFORMS.custom;

  const getStatusBadge = (challenge) => {
    if (!challenge.hasSubmitted) return <span className="badge badge-warning">Not Submitted</span>;
    if (challenge.mySubmission.status === 'accepted') return <span className="badge badge-success">✓ Accepted</span>;
    if (challenge.mySubmission.status === 'pending') return <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>⏳ Pending Review</span>;
    return <span className="badge badge-danger">✗ {challenge.mySubmission.status}</span>;
  };

  const stats = {
    total: challenges.length,
    completed: challenges.filter((c) => c.mySubmission?.status === 'accepted').length,
    pending: challenges.filter((c) => !c.hasSubmitted).length,
    totalPoints: challenges.reduce((sum, c) => sum + (c.mySubmission?.pointsAwarded || 0), 0),
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Coding Challenges</h1>
          <p>Solve challenges from various coding platforms</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Total Challenges', value: stats.total, color: '#2563eb', icon: '📝' },
          { label: 'Completed', value: stats.completed, color: '#059669', icon: '✓' },
          { label: 'Pending', value: stats.pending, color: '#d97706', icon: '⏳' },
          { label: 'Points Earned', value: stats.totalPoints, color: '#7c3aed', icon: '🏆' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: 16, borderTop: `3px solid ${stat.color}` }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>{stat.label}</p>
            <p style={{ fontSize: '1.75rem', fontWeight: 700, color: stat.color }}>{stat.icon} {stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select value={filters.platform} onChange={(e) => setFilters({ ...filters, platform: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Platforms</option>
            {Object.entries(PLATFORMS).map(([key, p]) => <option key={key} value={key}>{p.icon} {p.label}</option>)}
          </select>
          <select value={filters.difficulty} onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Difficulties</option>
            {['easy', 'medium', 'hard', 'expert'].map((d) => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
            <option value="">All Status</option>
            <option value="pending">Not Submitted</option>
            <option value="completed">Completed</option>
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
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: platformInfo.color + '20', color: platformInfo.color, fontSize: '0.7rem' }}>
                      {platformInfo.icon} {platformInfo.label}
                    </span>
                    <span className="badge" style={{ background: difficultyColors[c.difficulty] + '20', color: difficultyColors[c.difficulty], fontSize: '0.7rem' }}>
                      {c.difficulty}
                    </span>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 12, lineHeight: 1.5 }}>
                  {c.description.slice(0, 120)}{c.description.length > 120 ? '...' : ''}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                  <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Points</p>
                    <p style={{ fontWeight: 600, fontSize: '0.8125rem' }}>🏆 {c.points}</p>
                  </div>
                  <div style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: 6 }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Status</p>
                    <div style={{ fontSize: '0.8125rem' }}>{getStatusBadge(c)}</div>
                  </div>
                </div>
                {c.mySubmission?.pointsAwarded > 0 && (
                  <div style={{ background: '#f0fdf4', padding: '8px 10px', borderRadius: 6, marginBottom: 12, border: '1px solid #bbf7d0' }}>
                    <p style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>✓ Earned {c.mySubmission.pointsAwarded} points!</p>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleView(c)}>View Details</button>
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openSubmit(c)}>
                    {c.hasSubmitted ? 'Resubmit' : 'Submit'}
                  </button>
                </div>
              </div>
            );
          })}
          {challenges.length === 0 && <div className="empty-state"><p>No challenges assigned yet</p></div>}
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
              {getStatusBadge(viewModal)}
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
                <a href={viewModal.platformUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ display: 'inline-block' }}>
                  🔗 Solve on {getPlatformInfo(viewModal.platform).label}
                </a>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                ['Points', `🏆 ${viewModal.points}`],
                ['Level', `⭐ ${viewModal.level}`],
                ['Time Limit', viewModal.timeLimit ? `${viewModal.timeLimit} min` : 'No limit'],
                ['Your Points', viewModal.mySubmission?.pointsAwarded || 0],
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
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>📎 {r.label || r.url}</a>
                  </div>
                ))}
              </div>
            )}
            {viewModal.hints?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Hints</p>
                {viewModal.hints.map((h, i) => (
                  <p key={i} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 4 }}>💡 {h}</p>
                ))}
              </div>
            )}
            {viewModal.mySubmission && (
              <div style={{ background: '#f8fafc', padding: 12, borderRadius: 6, marginTop: 16 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 8 }}>Your Submission</p>
                <p style={{ fontSize: '0.875rem', marginBottom: 4 }}><strong>Status:</strong> {getStatusBadge(viewModal)}</p>
                {viewModal.mySubmission.remarks && <p style={{ fontSize: '0.875rem', marginBottom: 4 }}><strong>Remarks:</strong> {viewModal.mySubmission.remarks}</p>}
                {viewModal.mySubmission.pointsAwarded > 0 && <p style={{ fontSize: '0.875rem', color: '#059669', fontWeight: 600 }}>✓ Earned {viewModal.mySubmission.pointsAwarded} points</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submit Modal */}
      {submitModal && (
        <div className="modal-overlay" onClick={() => setSubmitModal(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submit Solution: {submitModal.title}</h2>
              <button className="modal-close" onClick={() => setSubmitModal(null)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Platform Submission URL *</label>
                <input
                  value={submitForm.platformSubmissionUrl}
                  onChange={(e) => setSubmitForm({ ...submitForm, platformSubmissionUrl: e.target.value })}
                  placeholder="https://leetcode.com/submissions/detail/..."
                  required
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Paste the link to your accepted submission on {getPlatformInfo(submitModal.platform).label}
                </p>
              </div>
              <div className="form-group">
                <label>Screenshot URL (Optional)</label>
                <input
                  value={submitForm.screenshotUrl}
                  onChange={(e) => setSubmitForm({ ...submitForm, screenshotUrl: e.target.value })}
                  placeholder="https://imgur.com/..."
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Upload screenshot to Imgur or similar and paste the link
                </p>
              </div>
              <div className="form-group">
                <label>Remarks (Optional)</label>
                <textarea
                  value={submitForm.remarks}
                  onChange={(e) => setSubmitForm({ ...submitForm, remarks: e.target.value })}
                  rows={3}
                  placeholder="Any additional notes about your solution..."
                />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSubmitModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Solution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentChallenges;
