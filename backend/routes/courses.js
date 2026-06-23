const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { protect, adminOnly } = require('../middleware/auth');

const isFacultyOrAdmin = (req, res, next) => {
  if (req.userRole === 'faculty' || req.userRole === 'admin') return next();
  res.status(403).json({ message: 'Access denied' });
};

// All authenticated: list courses
router.get('/', protect, async (req, res) => {
  try {
    const { department, semester, faculty } = req.query;
    const query = {};
    if (department) query.department = department;
    if (semester) query.semester = semester;
    if (faculty) query.faculty = faculty;
    // Faculty sees only their courses
    if (req.userRole === 'faculty') query.faculty = req.faculty._id;
    const courses = await Course.find(query)
      .populate('faculty', 'name email designation')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: courses });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('faculty', 'name email')
      .populate('enrolledStudents', 'name email registerNumber department');
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, data: course });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id/students', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('enrolledStudents', 'name email registerNumber department semester');
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, data: course.enrolledStudents });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.userRole === 'faculty') payload.faculty = req.faculty._id;
    const course = await Course.create(payload);
    res.status(201).json(course);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Update course (own only for faculty)
router.put('/:id', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.userRole === 'faculty') filter.faculty = req.faculty._id;
    const course = await Course.findOneAndUpdate(filter, req.body, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found or access denied' });
    res.json(course);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Enroll student — admin or faculty only
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    if (req.userRole !== 'admin' && req.userRole !== 'faculty')
      return res.status(403).json({ message: 'Admin or faculty access only' });
    const { studentId } = req.body;
    if (!studentId) return res.status(400).json({ message: 'studentId is required' });
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { enrolledStudents: studentId } },
      { new: true }
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Enrolled successfully', course });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
