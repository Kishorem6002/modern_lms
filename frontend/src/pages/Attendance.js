import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

const Attendance = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState([]);
  const [unmarked, setUnmarked] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bulkStatus, setBulkStatus] = useState({});
  const [viewStudent, setViewStudent] = useState(null);
  const [studentHistory, setStudentHistory] = useState(null);

  const fetchByDate = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/attendance/by-date/${date}`);
      setRecords(data.records);
      setUnmarked(data.unmarked);
      const init = {};
      data.unmarked.forEach((s) => { init[s._id] = 'present'; });
      setBulkStatus(init);
    } catch { }
    setLoading(false);
  }, [date]);

  useEffect(() => { fetchByDate(); }, [fetchByDate]);

  const handleBulkSubmit = async () => {
    const recordsPayload = Object.entries(bulkStatus).map(([student, status]) => ({ student, status }));
    try {
      await API.post('/attendance/bulk', { date, records: recordsPayload });
      toast.success('Attendance saved!');
      fetchByDate();
    } catch { toast.error('Failed to save attendance'); }
  };

  const handleViewStudent = async (studentId) => {
    try {
      const { data } = await API.get(`/attendance/by-student/${studentId}`);
      setStudentHistory(data);
      setViewStudent(studentId);
    } catch { }
  };

  const statusColor = { present: '#4caf50', absent: '#f44336', late: '#ff9800' };

  return (
    <div>
      <div className="page-header"><h1>Attendance Management</h1><p>Mark and track student attendance</p></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
          <div className="form-group" style={{ marginBottom: 0, flex: 1, maxWidth: 240 }}>
            <label>Select Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        {loading ? <div className="loading">Loading...</div> : (
          <>
            {records.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Marked ({records.length})</h3>
                <table>
                  <thead><tr><th>Student</th><th>Department</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={r._id}>
                        <td><p style={{ fontWeight: 600 }}>{r.student?.name}</p><p style={{ color: '#718096', fontSize: '0.8rem' }}>{r.student?.email}</p></td>
                        <td>{r.student?.department || '-'}</td>
                        <td><span className="badge" style={{ background: statusColor[r.status] + '20', color: statusColor[r.status] }}>{r.status}</span></td>
                        <td><button className="btn btn-secondary btn-sm" onClick={() => handleViewStudent(r.student?._id)}>History</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {unmarked.length > 0 && (
              <div>
                <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Mark Attendance ({unmarked.length} students)</h3>
                <table>
                  <thead><tr><th>Student</th><th>Program</th><th>Status</th></tr></thead>
                  <tbody>
                    {unmarked.map((s) => (
                      <tr key={s._id}>
                        <td><p style={{ fontWeight: 600 }}>{s.name}</p><p style={{ color: '#718096', fontSize: '0.8rem' }}>{s.email}</p></td>
                        <td>{s.program || '-'}</td>
                        <td>
                          <select value={bulkStatus[s._id] || 'present'} onChange={(e) => setBulkStatus({ ...bulkStatus, [s._id]: e.target.value })} style={{ width: 120 }}>
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="late">Late</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={handleBulkSubmit}>Save Attendance</button>
              </div>
            )}

            {records.length === 0 && unmarked.length === 0 && (
              <p style={{ color: '#718096', textAlign: 'center', padding: 20 }}>No students found</p>
            )}
          </>
        )}
      </div>

      {viewStudent && studentHistory && (
        <div className="modal-overlay" onClick={() => setViewStudent(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Attendance History</h2>
              <button className="modal-close" onClick={() => setViewStudent(null)}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {[['Total Days', studentHistory.stats.total], ['Present', studentHistory.stats.present], ['Percentage', `${studentHistory.stats.percentage}%`]].map(([k, v]) => (
                <div key={k} style={{ background: '#f7fafc', padding: 12, borderRadius: 8, textAlign: 'center' }}>
                  <p style={{ fontWeight: 700, fontSize: '1.3rem', color: '#1565c0' }}>{v}</p>
                  <p style={{ color: '#718096', fontSize: '0.8rem' }}>{k}</p>
                </div>
              ))}
            </div>
            <table>
              <thead><tr><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
              <tbody>
                {studentHistory.records.map((r) => (
                  <tr key={r._id}>
                    <td>{r.date}</td>
                    <td><span className="badge" style={{ background: statusColor[r.status] + '20', color: statusColor[r.status] }}>{r.status}</span></td>
                    <td style={{ color: '#718096', fontSize: '0.85rem' }}>{r.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
