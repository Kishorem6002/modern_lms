const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const { protect, isFacultyOrAdmin } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// 1. List Exams
router.get('/', protect, async (req, res) => {
  try {
    const query = {};
    if (req.userRole === 'faculty') query.createdBy = req.faculty._id;
    if (req.userRole === 'student') {
      query.status = 'published';
      query.department = req.student.department;
      query.semester = req.student.semester;
    }
    const exams = await Exam.find(query)
      .populate('course', 'title code')
      .sort({ deadline: 1 });
    res.json({ success: true, data: exams });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// 2. Create Exam
router.post('/', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.faculty?._id || req.body.createdBy);
    const exam = await Exam.create({ 
      ...req.body, 
      createdBy: faculty?._id, 
      department: faculty?.department 
    });

    if (exam.status === 'published') {
      await sendNotification({
        title: 'Exam Scheduled',
        message: `An exam "${exam.title}" has been scheduled for ${exam.deadline}.`,
        type: 'exam',
        dept: faculty?.department,
        senderId: faculty?._id,
        senderModel: 'Faculty'
      });
    }

    res.status(201).json({ success: true, data: exam });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// 3. Student: Get own exam results (published only)
router.get('/my/results', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
    const studentId = req.student._id;
    const Exam = require('../models/Exam');
    const exams = await Exam.find({
      status: 'published',
      department: req.student.department,
      'results.student': studentId
    }).populate('course', 'title code').sort({ deadline: -1 });

    const results = exams.map((e) => {
      const result = e.results.find((r) => r.student.toString() === studentId.toString());
      return {
        exam: {
          _id: e._id,
          title: e.title,
          examType: e.examType,
          maxMarks: e.maxMarks,
          examDate: e.deadline,
          course: e.course
        },
        result
      };
    });
    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// 4. Publish Results
router.put('/:id/results', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { results, publish } = req.body;
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { results, status: publish ? 'published' : 'draft' },
      { new: true }
    );

    if (publish) {
      const studentIds = results.map(r => r.student);
      await sendNotification({
        title: 'Exam Results Published',
        message: `Results for "${exam.title}" are now available.`,
        type: 'exam',
        students: studentIds,
        senderId: req.faculty?._id,
        senderModel: 'Faculty'
      });
    }

    res.json({ success: true, data: exam });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
