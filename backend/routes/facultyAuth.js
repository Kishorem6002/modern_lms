const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Faculty = require('../models/Faculty');
const { protect } = require('../middleware/auth');
const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');
const { logError, logInfo } = require('../utils/logger');

const generateToken = (id) =>
  jwt.sign({ id, role: 'faculty' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const fmt = (f) => ({
  id: f._id, name: f.name, email: f.email, employeeId: f.employeeId,
  department: f.department, designation: f.designation, role: 'faculty',
  subjects: f.subjects, status: f.status,
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    validateRequired(['email', 'password'], req.body);
    
    const normalizedEmail = validateEmail(email);
    const faculty = await Faculty.findOne({ email: normalizedEmail });
    
    if (!faculty || !(await faculty.matchPassword(password))) {
      logInfo('Failed faculty login attempt', { email: normalizedEmail });
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    if (faculty.status === 'inactive') {
      return res.status(403).json({ message: 'Account inactive. Contact administrator.' });
    }
    
    logInfo('Faculty login successful', { facultyId: faculty._id, email: faculty.email });
    res.json({ success: true, token: generateToken(faculty._id), user: fmt(faculty) });
  } catch (err) {
    logError(err, { route: '/faculty-auth/login' });
    const status = err.message && (err.message.includes('Invalid') || err.message.includes('Missing') || err.message.includes('required')) ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, employeeId, department, designation, phone } = req.body;
    validateRequired(['name', 'email', 'password', 'department'], req.body);
    
    const normalizedEmail = validateEmail(email);
    validatePassword(password);
    
    const exists = await Faculty.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    
    const faculty = await Faculty.create({ 
      name: name.trim(), 
      email: normalizedEmail, 
      password, 
      employeeId: employeeId?.trim() || '', 
      department, 
      designation: designation?.trim() || 'Assistant Professor', 
      phone: phone?.trim() || '' 
    });
    
    logInfo('New faculty registered', { facultyId: faculty._id, email: faculty.email });
    res.status(201).json({ success: true, token: generateToken(faculty._id), user: fmt(faculty) });
  } catch (err) {
    logError(err, { route: '/faculty-auth/register' });
    res.status(400).json({ message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty') return res.status(403).json({ message: 'Faculty access only' });
    if (!req.faculty) return res.status(404).json({ message: 'Faculty not found' });
    const faculty = await Faculty.findById(req.faculty._id).select('-password');
    if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
    res.json(faculty);
  } catch (err) {
    logError(err, { route: '/faculty-auth/me' });
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
