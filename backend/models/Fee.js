const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student:         { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  feeType:         { type: String, enum: ['tuition', 'hostel', 'transport', 'exam', 'library', 'other'], default: 'tuition' },
  amount:          { type: Number, required: true },
  dueDate:         { type: String, required: true },
  paidDate:        { type: String, default: '' },
  status:          { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
  semester:        { type: String, default: '' },
  academicYear:    { type: String, default: '' },
  remarks:         { type: String, default: '' },
  createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  // Payment gateway fields
  razorpayOrderId:   { type: String, default: '' },
  razorpayPaymentId: { type: String, default: '' },
  razorpaySignature: { type: String, default: '' },
  paymentMethod:     { type: String, default: '' }, // upi, card, netbanking, etc.
  receiptNumber:     { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Fee', feeSchema);
