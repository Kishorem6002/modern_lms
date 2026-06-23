const mongoose = require('mongoose');

const mentorshipMeetingSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  meetingDate: { type: String, required: true }, // YYYY-MM-DD
  notes: { type: String, required: true },
  followUpRequired: { type: Boolean, default: false },
  followUpDate: { type: String, default: '' },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'completed' },
  requestReason: { type: String, default: '' }, // If student requested the meeting
  feedback: { type: String, default: '' }, // Student feedback on meeting
}, { timestamps: true });

mentorshipMeetingSchema.index({ mentor: 1, student: 1 });
mentorshipMeetingSchema.index({ meetingDate: -1 });

module.exports = mongoose.model('MentorshipMeeting', mentorshipMeetingSchema);
