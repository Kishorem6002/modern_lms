const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Assignment = require('../models/Assignment');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const { protect, isFacultyOrAdmin } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'assignments');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `sub_${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// 1. List Assignments (Consolidated)
router.get('/', protect, async (req, res) => {
  try {
    const query = {};
    if (req.userRole === 'faculty') query.createdBy = req.faculty._id;
    if (req.userRole === 'student') {
      query.isActive = true;
      query.department = req.student.department;
      query.semester = req.student.semester;
    }
    const assignments = await Assignment.find(query)
      .populate('createdBy', 'name')
      .populate('course', 'title code')
      .sort({ deadline: 1 });
    res.json(assignments);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// 2. Create Assignment (Faculty/Admin)
router.post('/', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.faculty?._id || req.body.createdBy);
    if (!faculty) return res.status(404).json({ message: 'Faculty not found' });

    const assignment = await Assignment.create({
      ...req.body,
      createdBy: faculty._id,
      department: faculty.department
    });

    // Notify Students
    await sendNotification({
      title: 'New Assignment',
      message: `A new assignment "${assignment.title}" has been posted for ${req.body.courseName || 'your course'}.`,
      type: 'assignment',
      dept: faculty.department,
      senderId: faculty._id,
      senderModel: 'Faculty'
    });

    res.status(201).json({ success: true, data: assignment });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// 3. Submit Assignment (Student)
router.post('/:id/submit', protect, async (req, res) => {
  if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });

  upload.array('files', 5)(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });

    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment || !assignment.isActive) return res.status(400).json({ message: 'Assignment not found or closed' });

      const files = (req.files || []).map(f => ({ name: f.originalname, url: `/uploads/assignments/${f.filename}` }));
      const isLate = new Date() > new Date(assignment.deadline);
      const subIdx = assignment.submissions.findIndex(s => s.student.toString() === req.student._id.toString());

      const submissionData = {
        student: req.student._id,
        remarks: req.body.remarks || '',
        files,
        status: isLate ? 'late' : 'submitted',
        submittedAt: new Date()
      };

      if (subIdx > -1) assignment.submissions[subIdx] = submissionData;
      else assignment.submissions.push(submissionData);

      await assignment.save();
      res.json({ success: true, message: 'Submitted successfully', status: submissionData.status });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  });
});

// 4. Grade Submission (Faculty/Admin)
router.put('/:id/grade/:studentId', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { marksObtained, facultyRemarks, rubricScores } = req.body;
    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, 'submissions.student': req.params.studentId },
      { $set: { 
          'submissions.$.marksObtained': marksObtained, 
          'submissions.$.facultyRemarks': facultyRemarks, 
          'submissions.$.rubricScores': rubricScores || [],
          'submissions.$.status': 'graded' 
        } 
      },
      { new: true }
    );

    if (!assignment) return res.status(404).json({ message: 'Submission not found' });

    // Notify Student
    await sendNotification({
      title: 'Assignment Graded',
      message: `Your assignment "${assignment.title}" has been graded. Score: ${marksObtained}`,
      type: 'assignment',
      students: [req.params.studentId],
      senderId: req.userRole === 'faculty' ? req.faculty._id : null,
      senderModel: req.userRole === 'faculty' ? 'Faculty' : 'Admin'
    });

    res.json({ success: true, data: assignment });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
