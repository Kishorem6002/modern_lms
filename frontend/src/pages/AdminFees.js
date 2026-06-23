import React, { useEffect, useState, useCallback } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaPlus, FaTimes } from 'react-icons/fa';

const statusColor = { paid: '#4caf50', pending: '#ff9800', overdue: '#f44336' };

const AdminFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', feeType: '' });
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ student: '', feeType: 'tuition', amount: '', dueDate: '', semester: '', remarks: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchFees = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.feeType) params.feeType = filters.feeType;
      const { data } = await API.get('/fees', { params });
      setFees(data);
    } catch { }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchFees(); }, [fetchFees]);

  const openAddModal = async () => {
    setShowModal(true);
    setForm({ student: '', feeType: 'tuition', amount: '', dueDate: '', semester: '', remarks: '' });
    try {
      const { data } = await API.get('/students', { params: { limit: 1000 } });
      setStudents(data.students || []);
    } catch { toast.error('Failed to load students'); }
  };

  const handleAddFee = async (e) => {
    e.preventDefault();
    if (!form.student || !form.amount || !form.dueDate) {
      toast.error('Please fill required fields');
      return;
    }
    setSubmitting(true);
    try {
      await API.post('/fees', form);
      toast.success('Fee created successfully');
      setShowModal(false);
      fetchFees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create fee');
    }
    setSubmitting(false);
  };

  const markPaid = async (id) => {
    try {
      await API.put(`/fees/${id}`, { status: 'paid', paidDate: new Date().toISOString().split('T')[0] });
      toast.success('Marked as paid');
      fetchFees();
    } catch { toast.error('Failed to update'); }
  };

  const total = fees.reduce((s, f) => s + f.amount, 0);
  const collected = fees.filter((f) => f.status === 'paid').reduce((s, f) => s + f.amount, 0);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Fee Management</h1>
          <p>Track and manage student fees</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}><FaPlus /> Add Fee</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Fees', value: `₹${total.toLocaleString()}`, color: '#2196f3' },
          { label: 'Collected', value: `₹${collected.toLocaleString()}`, color: '#4caf50' },
          { label: 'Pending', value: `₹${(total - collected).toLocaleString()}`, color: '#f44336' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem' }}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
        <select value={filters.feeType} onChange={(e) => setFilters({ ...filters, feeType: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem' }}>
          <option value="">All Types</option>
          <option value="tuition">Tuition</option>
          <option value="hostel">Hostel</option>
          <option value="exam">Exam</option>
          <option value="library">Library</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Student</th><th>Reg No</th><th>Fee Type</th><th>Amount</th><th>Semester</th><th>Due Date</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {fees.map((f) => (
                  <tr key={f._id}>
                    <td style={{ fontWeight: 600 }}>{f.student?.name || '—'}</td>
                    <td>{f.student?.registerNumber || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{f.feeType || 'Tuition'}</td>
                    <td style={{ fontWeight: 600 }}>₹{f.amount.toLocaleString()}</td>
                    <td>{f.semester ? `Sem ${f.semester}` : '—'}</td>
                    <td>{f.dueDate?.split('T')[0]}</td>
                    <td><span className="badge" style={{ background: (statusColor[f.status] || '#999') + '20', color: statusColor[f.status] || '#999' }}>{f.status}</span></td>
                    <td>
                      {f.status !== 'paid' && (
                        <button onClick={() => markPaid(f._id)} className="btn btn-sm" style={{ background: '#dcfce7', color: '#16a34a', fontSize: '0.75rem' }}>Mark Paid</button>
                      )}
                    </td>
                  </tr>
                ))}
                {fees.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: '#718096', padding: 20 }}>No fee records found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h2>Add Student Fee</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleAddFee}>
              <div className="form-group">
                <label>Student *</label>
                <select required value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })}>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.registerNumber || s.email})</option>)}
                </select>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>Fee Type *</label>
                  <select required value={form.feeType} onChange={(e) => setForm({ ...form, feeType: e.target.value })}>
                    <option value="tuition">Tuition</option>
                    <option value="hostel">Hostel</option>
                    <option value="exam">Exam</option>
                    <option value="transport">Transport</option>
                    <option value="library">Library</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount (₹) *</label>
                  <input type="number" required min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>Due Date *</label>
                  <input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Semester (Optional)</label>
                  <input type="text" placeholder="e.g. 5" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label>Remarks (Optional)</label>
                <input type="text" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', justifyContent: 'center' }}>
                {submitting ? 'Saving...' : 'Add Fee Record'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFees;
