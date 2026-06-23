const mongoose = require('mongoose');

const meetingRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
  requestedBy: { type: String, enum: ['Student', 'Parent'], required: true },
  type: { type: String, enum: ['Academic', 'Career', 'Behavioral', 'General'], default: 'General' },
  status: { type: String, enum: ['pending', 'approved', 'completed', 'cancelled'], default: 'pending' },
  notes: { type: String, required: true },
  meetingDate: { type: Date, required: true },
  facultyRemarks: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('MeetingRequest', meetingRequestSchema);
