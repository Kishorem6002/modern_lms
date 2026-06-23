const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  course:      { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  department:  { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  semester:    { type: String, default: '' },
  deadline:    { type: String, required: true }, // renamed from dueDate
  maxMarks:    { type: Number, default: 10 },
  allowedFileTypes: [{ type: String, default: '.pdf' }],
  rubrics: [
    { 
      criterion: { type: String, required: true }, 
      maxMarks: { type: Number, required: true } 
    }
  ],
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
  submissions: [
    {
      student:     { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
      submittedAt: { type: Date, default: Date.now },
      files:       [{ name: String, url: String }],
      remarks:     { type: String, default: '' }, // Student remarks
      facultyRemarks: { type: String, default: '' }, // Faculty feedback (standardized)
      marksObtained: { type: Number, default: null }, // Standardized
      rubricScores: [{ criterion: String, score: Number }],
      status:      { type: String, enum: ['submitted', 'graded', 'late'], default: 'submitted' },
    },
  ],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
