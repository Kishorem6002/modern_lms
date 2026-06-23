const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Parent = require('../models/Parent');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const MeetingRequest = require('../models/MeetingRequest');
const Exam = require('../models/Exam');

// Middleware to ensure parent only accesses their own children
const validateChildAccess = async (req, res, next) => {
  if (req.userRole !== 'parent') return res.status(403).json({ message: 'Access denied' });
  const studentId = req.params.studentId || req.query.studentId;
  
  if (!req.parent.students.includes(studentId)) {
    return res.status(403).json({ message: 'Unauthorized: Student is not linked to this parent' });
  }
  next();
};

// GET linked children
router.get('/children', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Access denied' });
    const parent = await Parent.findById(req.parent._id).populate('students', 'name registerNumber profileImage department mentor');
    res.json(parent.students);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET specific child attendance
router.get('/child/:studentId/attendance', protect, validateChildAccess, async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await Attendance.find({ student: studentId }).populate('course', 'title code').sort({ date: -1 });
    const total = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const percentage = total > 0 ? Number(((present / total) * 100).toFixed(1)) : 100;
    let required = 0;
    if (percentage < 75) required = Math.ceil((0.75 * total - present) / 0.25);
    res.json({ stats: { total, present, percentage, requiredFor75: Math.max(0, required) }, records });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET my meeting requests
router.get('/meetings', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Access denied' });
    const meetings = await MeetingRequest.find({ parent: req.parent._id })
      .populate('student', 'name')
      .populate('faculty', 'name')
      .sort({ createdAt: -1 });
    res.json(meetings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// REQUEST a meeting
router.post('/meetings/request', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Access denied' });
    const { studentId, facultyId, type, notes, date } = req.body;
    if (!req.parent.students.includes(studentId)) return res.status(403).json({ message: 'Unauthorized access to student' });
    const request = await MeetingRequest.create({ student: studentId, parent: req.parent._id, faculty: facultyId, requestedBy: 'Parent', type, notes, meetingDate: date, status: 'pending' });
    res.status(201).json(request);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// GET child exam schedule
router.get('/child/:studentId/exams', protect, validateChildAccess, async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findById(studentId);
    const exams = await Exam.find({ status: 'published', department: student.department, semester: student.semester, deadline: { $gte: new Date().toISOString().split('T')[0] } }).populate('course', 'title code').sort({ deadline: 1 });
    res.json(exams);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
