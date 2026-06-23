const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { protect, isFacultyOrAdmin, studentOnly } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');
const { calculateStudentRisk } = require('../services/riskService');

// 1. Student: View own attendance
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const riskData = await calculateStudentRisk(req.student._id);
    const records = await Attendance.find({ student: req.student._id })
      .populate('faculty', 'name')
      .populate('course', 'title code')
      .sort({ date: -1 });

    res.json({ success: true, records, stats: riskData });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// 2. Faculty: Bulk mark attendance
router.post('/bulk', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { date, records, courseId } = req.body;
    if (!date || !records?.length) return res.status(400).json({ success: false, message: 'Date and records required' });
    if (records.length > 100) return res.status(400).json({ success: false, message: 'Cannot process more than 100 students at a time' });
    if (!courseId) return res.status(400).json({ success: false, message: 'courseId is required' });

    // Validate course ownership for faculty
    if (req.userRole === 'faculty') {
      const Course = require('../models/Course');
      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
      if (course.faculty.toString() !== req.faculty._id.toString()) {
        return res.status(403).json({ success: false, message: 'You do not own this course' });
      }
    }

    const markedBy = req.userRole === 'faculty' ? req.faculty._id : null;
    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.student, date, course: courseId },
        update: { $set: { student: r.student, date, status: r.status, course: courseId, faculty: markedBy } },
        upsert: true
      }
    }));

    await Attendance.bulkWrite(ops);

    // Risk Check & Notification
    for (const r of records) {
      const risk = await calculateStudentRisk(r.student);
      if (risk.riskLevel === 'High') {
        await sendNotification({
          title: 'Low Attendance Alert',
          message: `Your attendance has dropped to ${risk.attPct}%. Please maintain minimum 75%.`,
          type: 'academic_risk',
          students: [r.student],
          senderId: markedBy,
          senderModel: 'Faculty'
        });
      }
    }

    res.json({ success: true, message: 'Attendance processed successfully', count: records.length });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
