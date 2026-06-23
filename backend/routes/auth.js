const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { protect, adminOnly } = require('../middleware/auth');
const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');
const { logError, logInfo } = require('../utils/logger');

const generateToken = (id, role = 'admin') =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    validateRequired(['email', 'password'], req.body);
    
    const normalizedEmail = validateEmail(email);
    const admin = await Admin.findOne({ email: normalizedEmail });
    
    if (!admin || !(await admin.matchPassword(password))) {
      logInfo('Failed admin login attempt', { email: normalizedEmail });
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    logInfo('Admin login successful', { adminId: admin._id, email: admin.email });
    res.json({ 
      success: true,
      token: generateToken(admin._id, 'admin'), 
      user: { 
        id: admin._id, 
        name: admin.name, 
        email: admin.email, 
        role: 'admin' 
      } 
    });
  } catch (err) {
    logError(err, { route: '/auth/login' });
    const status = err.message && (err.message.includes('Invalid') || err.message.includes('Missing') || err.message.includes('required')) ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
});

router.get('/me', protect, adminOnly, (req, res) => res.json(req.admin));

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    validateRequired(['name', 'email', 'password'], req.body);
    
    const normalizedEmail = validateEmail(email);
    validatePassword(password);
    
    const exists = await Admin.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Admin already exists' });
    
    const admin = await Admin.create({ name: name.trim(), email: normalizedEmail, password });
    logInfo('New admin registered', { adminId: admin._id, email: admin.email });
    
    res.status(201).json({ 
      success: true,
      token: generateToken(admin._id, 'admin'), 
      user: { 
        id: admin._id, 
        name: admin.name, 
        email: admin.email, 
        role: 'admin' 
      } 
    });
  } catch (err) {
    logError(err, { route: '/auth/register' });
    const status = err.message && (err.message.includes('Invalid') || err.message.includes('Missing') || err.message.includes('required')) ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
});

module.exports = router;
