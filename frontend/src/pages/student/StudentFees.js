import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const STATUS_COLOR = {
  paid:    { bg: '#dcfce7', text: '#16a34a' },
  pending: { bg: '#fef9c3', text: '#a16207' },
  overdue: { bg: '#fee2e2', text: '#dc2626' },
};

const FEE_ICONS = {
  tuition:   '🎓',
  hostel:    '🏠',
  transport: '🚌',
  exam:      '📝',
  library:   '📚',
  other:     '💳',
};

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) return resolve(true);
    const script = document.createElement('script');
    script.id  = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const StudentFees = () => {
  const { student } = useAuth();
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [paying, setPaying]       = useState(null);   // feeId being processed
  const [receipt, setReceipt]     = useState(null);   // fee object for receipt modal
  const [activeTab, setActiveTab] = useState('all');  // all | pending | paid

  const fetchFees = useCallback(async () => {
    try {
      const { data: res } = await API.get('/fees/my');
      setData(res);
    } catch { toast.error('Failed to load fee records'); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchFees(); }, [fetchFees]);

  // ── Razorpay payment flow ─────────────────────────────────────────
  const handlePayNow = async (fee) => {
    setPaying(fee._id);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Payment gateway failed to load. Check your internet connection.');
        setPaying(null);
        return;
      }

      // 1. Create order on backend
      const { data: order } = await API.post(`/fees/${fee._id}/create-order`);

      // 2. Open Razorpay checkout
      const options = {
        key:         order.keyId,
        amount:      order.amount,
        currency:    order.currency,
        name:        'Modern LMS',
        description: `${fee.feeType.charAt(0).toUpperCase() + fee.feeType.slice(1)} Fee - Sem ${fee.semester || 'N/A'}`,
        order_id:    order.orderId,
        prefill: {
          name:  order.studentName,
          email: order.studentEmail,
        },
        theme: { color: '#2563eb' },
        modal: {
          ondismiss: () => {
            toast.info('Payment cancelled');
            setPaying(null);
          },
        },
        handler: async (response) => {
          try {
            // 3. Verify payment on backend
            const { data: result } = await API.post(`/fees/${fee._id}/verify-payment`, {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
            });
            toast.success(`✅ Payment successful! Receipt: ${result.receiptNumber}`);
            await fetchFees();
            // Auto-show receipt
            setReceipt(result.fee);
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
          }
          setPaying(null);
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        toast.error(`Payment failed: ${response.error.description}`);
        setPaying(null);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment');
      setPaying(null);
    }
  };

  const viewReceipt = async (fee) => {
    try {
      const { data: res } = await API.get(`/fees/${fee._id}/receipt`);
      setReceipt(res);
    } catch { toast.error('Could not load receipt'); }
  };

  if (loading) return <div className="loading">Loading fee records...</div>;

  const fees        = data?.fees || [];
  const summary     = data?.summary || { total: 0, paid: 0, pending: 0 };
  const overdueFees = fees.filter(f => f.status === 'overdue').length;

  const filtered = fees.filter(f => {
    if (activeTab === 'pending') return f.status === 'pending' || f.status === 'overdue';
    if (activeTab === 'paid')    return f.status === 'paid';
    return true;
  });

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Fee Payment</h1>
          <p>View, pay and download receipts for your fee records</p>
        </div>
        {overdueFees > 0 && (
          <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
            <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.875rem' }}>{overdueFees} overdue fee{overdueFees > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        {[
          { label: 'Total Fees',    value: `₹${summary.total.toLocaleString('en-IN')}`,   color: '#2563eb', bg: '#eff6ff',  icon: '💰' },
          { label: 'Amount Paid',   value: `₹${summary.paid.toLocaleString('en-IN')}`,    color: '#16a34a', bg: '#f0fdf4',  icon: '✅' },
          { label: 'Amount Due',    value: `₹${summary.pending.toLocaleString('en-IN')}`, color: '#dc2626', bg: '#fef2f2',  icon: '⏳' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ background: s.bg, borderLeft: `4px solid ${s.color}` }}>
            <div style={{ fontSize: '2rem' }}>{s.icon}</div>
            <div className="stat-info">
              <h3 style={{ color: s.color }}>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      {summary.total > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Payment Progress</span>
            <span style={{ fontWeight: 700, color: '#16a34a', fontSize: '0.875rem' }}>
              {Math.round((summary.paid / summary.total) * 100)}% Cleared
            </span>
          </div>
          <div style={{ background: '#e2e8f0', borderRadius: 10, height: 12, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(summary.paid / summary.total) * 100}%`,
              background: 'linear-gradient(90deg, #16a34a, #22c55e)',
              borderRadius: 10,
              transition: 'width 0.8s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: '0.75rem', color: '#64748b' }}>
            <span>Paid: ₹{summary.paid.toLocaleString('en-IN')}</span>
            <span>Remaining: ₹{summary.pending.toLocaleString('en-IN')}</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[
          { key: 'all',     label: `All (${fees.length})` },
          { key: 'pending', label: `Pending (${fees.filter(f => f.status !== 'paid').length})` },
          { key: 'paid',    label: `Paid (${fees.filter(f => f.status === 'paid').length})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              background: activeTab === tab.key ? '#2563eb' : '#f1f5f9',
              color:      activeTab === tab.key ? '#fff'    : '#64748b',
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fee Cards */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <p style={{ fontSize: '3rem', marginBottom: 12 }}>🎉</p>
          <p style={{ fontWeight: 600, fontSize: '1.125rem', marginBottom: 4 }}>
            {activeTab === 'paid' ? 'No paid fees yet' : 'No pending fees!'}
          </p>
          <p style={{ color: '#64748b' }}>
            {activeTab === 'paid' ? 'Complete a payment to see receipts here.' : 'You\'re all caught up with your payments.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((fee) => {
            const sc      = STATUS_COLOR[fee.status] || STATUS_COLOR.pending;
            const isOverdue = fee.status === 'overdue';
            const isPaid    = fee.status === 'paid';
            const isPaying  = paying === fee._id;

            return (
              <div
                key={fee._id}
                className="card"
                style={{
                  borderLeft: `4px solid ${isPaid ? '#16a34a' : isOverdue ? '#dc2626' : '#f59e0b'}`,
                  padding: 20,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  {/* Left: Fee Info */}
                  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 12,
                      background: isPaid ? '#f0fdf4' : isOverdue ? '#fef2f2' : '#fffbeb',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.5rem', flexShrink: 0
                    }}>
                      {FEE_ICONS[fee.feeType] || '💳'}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4, textTransform: 'capitalize' }}>
                        {fee.feeType} Fee
                      </p>
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.8125rem', color: '#64748b' }}>
                        {fee.semester    && <span>📅 Semester {fee.semester}</span>}
                        {fee.academicYear && <span>🗓 {fee.academicYear}</span>}
                        <span>Due: {fee.dueDate?.split('T')[0] || '—'}</span>
                        {isPaid && fee.paidDate && <span style={{ color: '#16a34a' }}>✅ Paid: {fee.paidDate}</span>}
                        {isPaid && fee.paymentMethod && (
                          <span style={{ textTransform: 'capitalize' }}>via {fee.paymentMethod}</span>
                        )}
                      </div>
                      {fee.remarks && (
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>Note: {fee.remarks}</p>
                      )}
                    </div>
                  </div>

                  {/* Right: Amount + Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '1.5rem', fontWeight: 800, color: isPaid ? '#16a34a' : isOverdue ? '#dc2626' : '#1e293b' }}>
                        ₹{fee.amount.toLocaleString('en-IN')}
                      </p>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px',
                        borderRadius: 20, background: sc.bg, color: sc.text
                      }}>
                        {fee.status.toUpperCase()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      {isPaid ? (
                        <button
                          onClick={() => viewReceipt(fee)}
                          style={{
                            padding: '8px 16px', borderRadius: 8, border: '1px solid #16a34a',
                            background: '#f0fdf4', color: '#16a34a', fontWeight: 600,
                            fontSize: '0.8125rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                          }}
                        >
                          🧾 View Receipt
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePayNow(fee)}
                          disabled={isPaying}
                          style={{
                            padding: '10px 24px', borderRadius: 8, border: 'none',
                            background: isPaying ? '#94a3b8' : isOverdue ? '#dc2626' : '#2563eb',
                            color: '#fff', fontWeight: 700, fontSize: '0.875rem',
                            cursor: isPaying ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', gap: 8,
                            boxShadow: isPaying ? 'none' : '0 2px 8px rgba(37,99,235,0.3)',
                            transition: 'all 0.2s',
                          }}
                        >
                          {isPaying ? (
                            <>
                              <span style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                              Processing...
                            </>
                          ) : (
                            <>💳 Pay Now</>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Overdue warning */}
                {isOverdue && (
                  <div style={{ marginTop: 12, padding: '8px 12px', background: '#fef2f2', borderRadius: 6, border: '1px solid #fecaca', fontSize: '0.8125rem', color: '#dc2626' }}>
                    ⚠️ This fee is overdue. Please pay immediately to avoid penalties.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Modal */}
      {receipt && (
        <div
          className="modal-overlay"
          onClick={() => setReceipt(null)}
          style={{ zIndex: 1000 }}
        >
          <div
            className="modal"
            style={{ maxWidth: 480 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Receipt Header */}
            <div style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', padding: '24px 24px 20px', borderRadius: '12px 12px 0 0', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>✅</div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 4 }}>Payment Successful</h2>
              <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Receipt No: {receipt.receiptNumber || '—'}</p>
            </div>

            {/* Receipt Body */}
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  ['Student',        student?.name || receipt.student?.name || '—'],
                  ['Register No',    student?.registerNumber || receipt.student?.registerNumber || '—'],
                  ['Fee Type',       (receipt.feeType || '').charAt(0).toUpperCase() + (receipt.feeType || '').slice(1)],
                  ['Semester',       receipt.semester ? `Semester ${receipt.semester}` : '—'],
                  ['Academic Year',  receipt.academicYear || '—'],
                  ['Amount Paid',    `₹${(receipt.amount || 0).toLocaleString('en-IN')}`],
                  ['Payment Date',   receipt.paidDate || '—'],
                  ['Payment Method', (receipt.paymentMethod || 'Online').toUpperCase()],
                  ['Transaction ID', receipt.razorpayPaymentId || '—'],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>{label}</span>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1e293b', textAlign: 'right', maxWidth: '55%', wordBreak: 'break-all' }}>{value}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 20, padding: 12, background: '#f0fdf4', borderRadius: 8, border: '1px solid #bbf7d0', textAlign: 'center' }}>
                <p style={{ fontSize: '0.8125rem', color: '#16a34a', fontWeight: 600 }}>
                  🎓 This is your official payment receipt. Keep it for your records.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button
                  onClick={() => window.print()}
                  style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  🖨️ Print Receipt
                </button>
                <button
                  onClick={() => setReceipt(null)}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media print {
          body > *:not(.modal-overlay) { display: none !important; }
          .modal-overlay { position: static !important; background: none !important; }
          .modal { box-shadow: none !important; max-width: 100% !important; }
          button { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default StudentFees;
