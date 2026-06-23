const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  code:        { type: String, required: true, trim: true },
  department:  { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  program:     { type: String, default: '' },
  semester:    { type: String, default: '' },
  credits:     { type: Number, default: 3 },
  faculty:     { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  description: { type: String, default: '' },
  isActive:    { type: Boolean, default: true },
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
