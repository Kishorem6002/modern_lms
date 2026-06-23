import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { FaBook, FaVideo, FaQuestionCircle } from 'react-icons/fa';

const typeIcon = { article: <FaBook />, video: <FaVideo />, quiz: <FaQuestionCircle /> };
const typeColor = { article: '#2196f3', video: '#f44336', quiz: '#9c27b0' };

const StudentContent = () => {
  const [content, setContent] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    setLoading(true);
    API.get('/student-portal/content', { params: { type: typeFilter } })
      .then((res) => { setContent(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [typeFilter]);

  const openContent = (c) => { setSelected(c); setQuizAnswers({}); setQuizResult(null); };

  const submitQuiz = () => {
    if (!selected?.quizQuestions) return;
    let correct = 0;
    selected.quizQuestions.forEach((q, i) => {
      if (Number(quizAnswers[i]) === q.correctAnswer) correct++;
    });
    setQuizResult({ correct, total: selected.quizQuestions.length });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Learn 📚</h1>
        <p>Explore articles, videos, and quizzes to boost your eco knowledge</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {['', 'article', 'video', 'quiz'].map((t) => (
          <button key={t} className={`btn ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`} style={typeFilter === t ? { background: '#1565c0' } : {}} onClick={() => setTypeFilter(t)}>
            {t === '' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {content.map((c) => (
            <div key={c._id} className="card" style={{ borderTop: `4px solid ${typeColor[c.type]}`, cursor: 'pointer' }} onClick={() => openContent(c)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ color: typeColor[c.type], fontSize: '1.2rem' }}>{typeIcon[c.type]}</span>
                <span className="badge badge-info">{c.type}</span>
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 8, fontSize: '1rem' }}>{c.title}</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 12 }}>{c.description}</p>
              {c.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {c.tags.map((t) => <span key={t} className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>#{t}</span>)}
                </div>
              )}
              {c.type === 'quiz' && <p style={{ color: '#9c27b0', fontSize: '0.8rem', marginTop: 8 }}>📝 {c.quizQuestions?.length || 0} questions</p>}
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selected.title}</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <span className="badge badge-info" style={{ marginBottom: 16, display: 'inline-block' }}>{selected.type}</span>

            {selected.type === 'article' && <p style={{ color: '#4a5568', lineHeight: 1.7 }}>{selected.body || selected.description}</p>}

            {selected.type === 'video' && (
              <div>
                <p style={{ color: '#718096', marginBottom: 12 }}>{selected.description}</p>
                <a href={selected.url} target="_blank" rel="noreferrer" className="btn" style={{ background: '#f44336', color: 'white' }}>▶ Watch Video</a>
              </div>
            )}

            {selected.type === 'quiz' && (
              <div>
                {!quizResult ? (
                  <>
                    {selected.quizQuestions?.map((q, i) => (
                      <div key={i} style={{ marginBottom: 20 }}>
                        <p style={{ fontWeight: 600, marginBottom: 10 }}>{i + 1}. {q.question}</p>
                        {q.options.map((opt, j) => (
                          <label key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', marginBottom: 6, background: quizAnswers[i] === j ? '#e3f2fd' : '#f7fafc', borderRadius: 8, cursor: 'pointer', border: `1px solid ${quizAnswers[i] === j ? '#1565c0' : '#e2e8f0'}` }}>
                            <input type="radio" name={`q${i}`} value={j} checked={quizAnswers[i] === j} onChange={() => setQuizAnswers({ ...quizAnswers, [i]: j })} />
                            {opt}
                          </label>
                        ))}
                      </div>
                    ))}
                    <button className="btn" style={{ background: '#1565c0', color: 'white', width: '100%' }} onClick={submitQuiz} disabled={Object.keys(quizAnswers).length < (selected.quizQuestions?.length || 0)}>Submit Quiz</button>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: 20 }}>
                    <p style={{ fontSize: '3rem' }}>{quizResult.correct === quizResult.total ? '🎉' : '📝'}</p>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: 12 }}>{quizResult.correct} / {quizResult.total} Correct</h3>
                    <p style={{ color: '#718096', marginTop: 8 }}>{quizResult.correct === quizResult.total ? 'Perfect score! Amazing!' : 'Good effort! Keep learning!'}</p>
                    <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={() => { setQuizAnswers({}); setQuizResult(null); }}>Try Again</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentContent;
