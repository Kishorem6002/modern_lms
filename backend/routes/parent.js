const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Parent = require('../models/Parent');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');
const { logError, logInfo } = require('../utils/logger');

const generateToken = (id) =>
  jwt.sign({ id, role: 'parent' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const formatParent = (parent) => ({
  id: parent._id,
  name: parent.name,
  email: parent.email,
  role: 'parent',
  students: parent.students,
});

const registerHandler = async (req, res) => {
  try {
    const { name, email, password, phone, studentEmail } = req.body;
    validateRequired(['name', 'email', 'password', 'studentEmail'], req.body);
    
    const normalizedEmail = validateEmail(email);
    const normalizedStudentEmail = validateEmail(studentEmail);
    validatePassword(password);
    
    const student = await Student.findOne({ email: normalizedStudentEmail });
    if (!student) return res.status(404).json({ message: 'No student found with that email address' });
    
    const exists = await Parent.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    
    const parent = await Parent.create({ 
      name: name.trim(), 
      email: normalizedEmail, 
      password, 
      phone: phone?.trim() || '', 
      students: [student._id] 
    });
    
    const populated = await Parent.findById(parent._id)
      .populate('students', 'name email points status');
    
    logInfo('New parent registered', { parentId: parent._id, email: parent.email, studentId: student._id });
    res.status(201).json({ success: true, token: generateToken(parent._id), user: formatParent(populated) });
  } catch (err) {
    logError(err, { route: '/parent/register' });
    res.status(400).json({ message: err.message });
  }
};

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    validateRequired(['email', 'password'], req.body);
    
    const normalizedEmail = validateEmail(email);
    const parent = await Parent.findOne({ email: normalizedEmail })
      .populate('students', 'name email points status');
    
    if (!parent || !(await parent.matchPassword(password))) {
      logInfo('Failed parent login attempt', { email: normalizedEmail });
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    logInfo('Parent login successful', { parentId: parent._id, email: parent.email });
    res.json({ success: true, token: generateToken(parent._id), user: formatParent(parent) });
  } catch (err) {
    logError(err, { route: '/parent/login' });
    const status = err.message && (err.message.includes('Invalid') || err.message.includes('Missing') || err.message.includes('required')) ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
});

router.post('/register', registerHandler);
router.post('/signup', registerHandler);

router.get('/me', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
    const parent = await Parent.findById(req.parent._id)
      .populate('students', 'name email points status');
    if (!parent) return res.status(404).json({ message: 'Parent not found' });
    res.json(parent);
  } catch (err) {
    logError(err, { route: '/parent/me' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/child', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
    if (!req.parent || !req.parent.students || req.parent.students.length === 0) return res.status(404).json({ message: 'Parent not found or no students linked' });
    const student = await Student.findById(req.parent.students[0]).populate('department');
    if (!student) return res.status(404).json({ message: 'Linked student not found' });
    res.json(student);
  } catch (err) {
    logError(err, { route: '/parent/child' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/child/attendance', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
    if (!req.parent || !req.parent.students || req.parent.students.length === 0) return res.status(404).json({ message: 'Parent not found or no students linked' });
    const records = await Attendance.find({ student: req.parent.students[0] }).sort({ date: -1 });
    const total = records.length;
    const present = records.filter((r) => r.status === 'present').length;
    const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
    res.json({ records, stats: { total, present, absent: total - present, percentage } });
  } catch (err) {
    logError(err, { route: '/parent/child/attendance' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/child/leaves', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
    if (!req.parent || !req.parent.students || req.parent.students.length === 0) return res.status(404).json({ message: 'Parent not found or no students linked' });
    const leaves = await Leave.find({ student: req.parent.students[0] }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    logError(err, { route: '/parent/child/leaves' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/notifications', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(20);
    res.json(notifications);
  } catch (err) {
    logError(err, { route: '/parent/notifications' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/child/results', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
    if (!req.parent || !req.parent.students || req.parent.students.length === 0) return res.status(404).json({ message: 'Parent not found or no students linked' });
    const Exam = require('../models/Exam');
    const studentId = req.parent.students[0];
    const student = await Student.findById(studentId).select('department semester');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    const exams = await Exam.find({
      isPublished: true,
      'results.student': studentId,
    }).populate('course', 'title code');
    const myResults = exams.map((e) => {
      const r = e.results.find((r) => r.student.toString() === studentId.toString());
      return { exam: { _id: e._id, title: e.title, examDate: e.examDate, maxMarks: e.maxMarks, examType: e.examType, course: e.course }, result: r };
    });
    res.json(myResults);
  } catch (err) {
    logError(err, { route: '/parent/child/results' });
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
