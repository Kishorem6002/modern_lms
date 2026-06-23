const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title:      { type: String, required: true },
  course:     { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  semester:   { type: String, required: true },
  batch:      { type: String, default: '' },
  deadline:   { type: String, required: true }, // renamed from examDate
  maxMarks:   { type: Number, default: 100 },
  examType:   { type: String, enum: ['internal', 'midterm', 'final', 'external', 'quiz', 'lab'], default: 'internal' },
  description: { type: String, default: '' },
  instructions: { type: String, default: '' },
  weightage:   { type: Number, default: 0 }, // % of total grade
  syllabusFile: { type: String, default: '' },
  status:      { type: String, enum: ['draft', 'published', 'completed', 'cancelled'], default: 'draft' },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  results: [
    {
      student:    { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
      marksObtained: { type: Number, default: 0 },
      grade:      { type: String, default: '' },
      remarks:    { type: String, default: '' },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);
