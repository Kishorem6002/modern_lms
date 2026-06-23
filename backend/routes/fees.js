const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Fee = require('../models/Fee');
const { protect, adminOnly } = require('../middleware/auth');

// ── Razorpay instance ─────────────────────────────────────────────────
const getRazorpay = () => {
  const Razorpay = require('razorpay');
  if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('REPLACE')) {
    throw new Error('Razorpay keys not configured in .env');
  }
  return new Razorpay({
    key_id:    process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// ─────────────────────────────────────────────────────────────────────
// IMPORTANT: Specific named routes MUST come before /:id wildcard routes
// ─────────────────────────────────────────────────────────────────────

// ── Student: view own fees ────────────────────────────────────────────
router.get('/my', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
    const fees = await Fee.find({ student: req.student._id }).sort({ dueDate: 1 });
    const total = fees.reduce((s, f) => s + f.amount, 0);
    const paid  = fees.filter((f) => f.status === 'paid').reduce((s, f) => s + f.amount, 0);
    res.json({ fees, summary: { total, paid, pending: total - paid } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Admin: get all fees ───────────────────────────────────────────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { student, status, feeType, semester } = req.query;
    const query = {};
    if (student)  query.student  = student;
    if (status)   query.status   = status;
    if (feeType)  query.feeType  = feeType;
    if (semester) query.semester = semester;
    const fees = await Fee.find(query)
      .populate('student', 'name email registerNumber department')
      .sort({ createdAt: -1 });
    res.json(fees);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Admin: create fee record ──────────────────────────────────────────
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const fee = await Fee.create({ ...req.body, createdBy: req.admin._id });
    res.status(201).json(fee);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ── Admin: bulk create fees ───────────────────────────────────────────
router.post('/bulk', protect, adminOnly, async (req, res) => {
  try {
    const { studentIds, feeType, amount, dueDate, semester, academicYear } = req.body;
    const fees = studentIds.map((sid) => ({
      student: sid, feeType, amount, dueDate, semester, academicYear, createdBy: req.admin._id,
    }));
    await Fee.insertMany(fees);
    res.json({ message: `${fees.length} fee records created` });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ── Student: Create Razorpay order ────────────────────────────────────
router.post('/:id/create-order', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });

    const fee = await Fee.findOne({ _id: req.params.id, student: req.student._id });
    if (!fee)                      return res.status(404).json({ message: 'Fee record not found' });
    if (fee.status === 'paid')     return res.status(400).json({ message: 'Fee already paid' });

    const razorpay = getRazorpay();
    const order = await razorpay.orders.create({
      amount:   fee.amount * 100,       // convert ₹ to paise
      currency: 'INR',
      receipt:  `fee_${fee._id}`,
      notes:    { feeId: fee._id.toString(), studentId: req.student._id.toString(), feeType: fee.feeType },
    });

    fee.razorpayOrderId = order.id;
    await fee.save();

    res.json({
      orderId:      order.id,
      amount:       order.amount,
      currency:     order.currency,
      keyId:        process.env.RAZORPAY_KEY_ID,
      feeId:        fee._id,
      feeType:      fee.feeType,
      studentName:  req.student.name,
      studentEmail: req.student.email,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Student: Verify payment & mark paid ──────────────────────────────
router.post('/:id/verify-payment', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification fields' });
    }

    // Verify HMAC-SHA256 signature
    const expectedSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed: invalid signature' });
    }

    // Fetch payment method from Razorpay (non-critical)
    let paymentMethod = '';
    try {
      const razorpay = getRazorpay();
      const payment  = await razorpay.payments.fetch(razorpay_payment_id);
      paymentMethod  = payment.method || '';
    } catch (_) { /* ignore */ }

    const receiptNumber = `RCPT-${Date.now()}-${Math.floor(Math.random() * 9000) + 1000}`;

    const fee = await Fee.findOneAndUpdate(
      { _id: req.params.id, student: req.student._id },
      {
        status:            'paid',
        paidDate:          new Date().toISOString().split('T')[0],
        razorpayOrderId:   razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        paymentMethod,
        receiptNumber,
      },
      { new: true }
    );

    if (!fee) return res.status(404).json({ message: 'Fee record not found' });

    // Return flat object — NOT wrapped in { success, data } to avoid axios interceptor issues
    res.json({ receiptNumber, fee, message: 'Payment successful!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Student: Get receipt ──────────────────────────────────────────────
router.get('/:id/receipt', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
    const fee = await Fee.findOne({ _id: req.params.id, student: req.student._id })
      .populate('student', 'name email registerNumber');
    if (!fee)                  return res.status(404).json({ message: 'Fee not found' });
    if (fee.status !== 'paid') return res.status(400).json({ message: 'Fee not paid yet' });
    res.json(fee);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Admin: update fee ─────────────────────────────────────────────────
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('student', 'name email registerNumber');
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    res.json(fee);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ── Admin: delete fee ─────────────────────────────────────────────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Fee.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fee record deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
