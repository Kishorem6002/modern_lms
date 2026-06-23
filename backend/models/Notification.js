const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['announcement', 'alert', 'reward', 'academic_risk', 'assignment', 'exam', 'attendance', 'mentorship', 'document', 'engagement'], 
    default: 'announcement' 
  },
  targetRoles: [{ type: String, enum: ['student', 'faculty', 'parent', 'admin'] }],
  targetDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  targetStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  sentBy: { type: mongoose.Schema.Types.ObjectId, refPath: 'senderModel' },
  senderModel: { type: String, enum: ['Admin', 'Faculty'], default: 'Admin' },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
