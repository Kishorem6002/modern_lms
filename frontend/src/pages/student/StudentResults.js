import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const gradeColor = { O: '#059669', 'A+': '#0891b2', A: '#2563eb', 'B+': '#7c3aed', B: '#d97706', C: '#f59e0b', F: '#dc2626' };

const StudentResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/exams/my/results')
      .then((res) => { setResults(res.data || []); setLoading(false); })
      .catch(() => { toast.error('Failed to load results'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  const passed = results.filter((r) => r.result?.grade !== 'F' && r.result).length;
  const avg = results.length > 0
    ? (results.reduce((s, r) => s + (r.result?.marksObtained || 0), 0) / results.length).toFixed(1)
    : 0;

  return (
    <div>
      <div className="page-header"><h1>My Results</h1><p>Published exam results</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Exams', value: results.length, color: '#2196f3' },
          { label: 'Passed', value: passed, color: '#4caf50' },
          { label: 'Average Marks', value: avg, color: '#9c27b0' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Exam</th><th>Course</th><th>Type</th><th>Date</th><th>Marks</th><th>Grade</th></tr>
            </thead>
            <tbody>
              {results.map(({ exam, result }) => (
                <tr key={exam._id}>
                  <td style={{ fontWeight: 600 }}>{exam.title}</td>
                  <td>{exam.course?.title || '—'}</td>
                  <td style={{ textTransform: 'capitalize' }}>{exam.examType}</td>
                  <td>{exam.examDate?.split('T')[0]}</td>
                  <td>{result ? `${result.marksObtained} / ${exam.maxMarks}` : '—'}</td>
                  <td>
                    {result?.grade ? (
                      <span className="badge" style={{ background: (gradeColor[result.grade] || '#999') + '20', color: gradeColor[result.grade] || '#999', fontWeight: 700 }}>
                        {result.grade}
                      </span>
                    ) : '—'}
                  </td>
                </tr>
              ))}
              {results.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: '#718096', padding: 20 }}>No results published yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentResults;
