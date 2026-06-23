const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const { protect, studentOnly } = require('../middleware/auth');
const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');
const { logError, logInfo } = require('../utils/logger');

const generateToken = (id) =>
  jwt.sign({ id, role: 'student' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const formatStudent = (s) => ({
  id: s._id,
  name: s.name,
  email: s.email,
  registerNumber: s.registerNumber,
  department: s.department,
  program: s.program,
  batch: s.batch,
  academicYear: s.academicYear,
  semester: s.semester,
  role: 'student',
  points: s.points,
  status: s.status,
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    validateRequired(['email', 'password'], req.body);
    
    const normalizedEmail = validateEmail(email);
    const student = await Student.findOne({ email: normalizedEmail });
    
    if (!student || !(await student.matchPassword(password))) {
      logInfo('Failed student login attempt', { email: normalizedEmail });
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    if (student.status === 'inactive') {
      return res.status(403).json({ message: 'Account is inactive. Contact the administrator.' });
    }
    
    logInfo('Student login successful', { studentId: student._id, email: student.email });
    res.json({ success: true, token: generateToken(student._id), user: formatStudent(student) });
  } catch (err) {
    logError(err, { route: '/student-auth/login' });
    const status = err.message && (err.message.includes('Invalid') || err.message.includes('Missing') || err.message.includes('required')) ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password,
      registerNumber, department, program, batch,
      yearOfJoining, academicYear, semester,
      phone, dateOfBirth, gender, address,
      guardianName, guardianPhone, guardianRelation,
    } = req.body;
    
    validateRequired(['name', 'email', 'password'], req.body);
    const normalizedEmail = validateEmail(email);
    validatePassword(password);
    
    const exists = await Student.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email address is already registered' });
    
    const student = await Student.create({
      name: name.trim(), 
      email: normalizedEmail, 
      password,
      registerNumber: registerNumber?.trim() || '',
      department: department || null,
      program: program?.trim() || '',
      batch: batch?.trim() || '',
      yearOfJoining: yearOfJoining?.trim() || '',
      academicYear: academicYear?.trim() || '',
      semester: semester?.trim() || '',
      phone: phone?.trim() || '',
      dateOfBirth: dateOfBirth || '',
      gender: gender || '',
      address: address?.trim() || '',
      guardianName: guardianName?.trim() || '',
      guardianPhone: guardianPhone?.trim() || '',
      guardianRelation: guardianRelation?.trim() || '',
    });
    
    logInfo('New student registered', { studentId: student._id, email: student.email });
    res.status(201).json({ success: true, token: generateToken(student._id), user: formatStudent(student) });
  } catch (err) {
    logError(err, { route: '/student-auth/register' });
    res.status(400).json({ message: err.message });
  }
});

router.get('/me', protect, studentOnly, (req, res) => res.json(req.student));

// Change password
router.put('/change-password', protect, studentOnly, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const student = await Student.findById(req.student._id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Verify current password
    const isMatch = await student.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Update password
    student.password = newPassword;
    await student.save();

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
