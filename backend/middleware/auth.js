const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Faculty = require('../models/Faculty');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role === 'student') {
      req.student = await Student.findById(decoded.id).select('-password');
      if (!req.student) return res.status(401).json({ message: 'Account not found' });
      req.userRole = 'student';
    } else if (decoded.role === 'parent') {
      req.parent = await Parent.findById(decoded.id).select('-password');
      if (!req.parent) return res.status(401).json({ message: 'Account not found' });
      req.userRole = 'parent';
    } else if (decoded.role === 'faculty') {
      req.faculty = await Faculty.findById(decoded.id).select('-password');
      if (!req.faculty) return res.status(401).json({ message: 'Account not found' });
      req.userRole = 'faculty';
    } else if (decoded.role === 'admin') {
      req.admin = await Admin.findById(decoded.id).select('-password');
      if (!req.admin) return res.status(401).json({ message: 'Account not found' });
      req.userRole = 'admin';
    } else {
      return res.status(401).json({ message: 'Invalid token role' });
    }
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.userRole !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
};

const studentOnly = (req, res, next) => {
  if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
  next();
};

const parentOnly = (req, res, next) => {
  if (req.userRole !== 'parent') return res.status(403).json({ message: 'Parent access only' });
  next();
};

const facultyOnly = (req, res, next) => {
  if (req.userRole !== 'faculty') return res.status(403).json({ message: 'Faculty access only' });
  next();
};

const isFacultyOrAdmin = (req, res, next) => {
  if (req.userRole === 'faculty' || req.userRole === 'admin') return next();
  res.status(403).json({ message: 'Faculty or Admin access only' });
};

module.exports = { protect, adminOnly, studentOnly, parentOnly, facultyOnly, isFacultyOrAdmin };
