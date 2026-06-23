const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student:  { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course:   { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  faculty:  { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', default: null },
  date:     { type: String, required: true }, // stored as YYYY-MM-DD string for easy querying
  session:  { type: String, enum: ['FN', 'AN'], default: 'FN' },
  status:   { type: String, enum: ['present', 'absent', 'late'], default: 'present' },
  remarks:  { type: String, default: '' },
}, { timestamps: true });

// Unique per student+date+course combination
attendanceSchema.index({ student: 1, date: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
