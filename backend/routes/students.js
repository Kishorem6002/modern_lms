const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/', async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const query = {};
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape regex special chars
      query.$or = [
        { name: new RegExp(safeSearch, 'i') }, 
        { email: new RegExp(safeSearch, 'i') },
        { registerNumber: new RegExp(safeSearch, 'i') }
      ];
    }
    if (status) query.status = status;
    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    res.json({ students, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-password').populate('completedActivities');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');
    validateRequired(['name', 'email', 'password'], req.body);
    const normalizedEmail = validateEmail(req.body.email);
    validatePassword(req.body.password);
    const exists = await Student.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    if (req.body.registerNumber) {
      const regExists = await Student.findOne({ registerNumber: req.body.registerNumber });
      if (regExists) return res.status(400).json({ message: 'Registration number already exists' });
    }

    const student = await Student.create({ ...req.body, email: normalizedEmail });
    const { password: _, ...safe } = student.toObject();
    res.status(201).json(safe);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const update = { ...req.body };
    // If password provided, hash it manually (findByIdAndUpdate bypasses pre-save hook)
    if (update.password && update.password.trim() !== '') {
      const bcrypt = require('bcryptjs');
      update.password = await bcrypt.hash(update.password, 10);
    } else {
      delete update.password;
    }
    const student = await Student.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
