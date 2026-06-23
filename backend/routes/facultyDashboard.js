const express = require('express');
const router = express.Router();
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const { protect, facultyOnly } = require('../middleware/auth');

// Faculty dashboard overview
router.get('/dashboard', protect, facultyOnly, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.faculty._id).populate('department', 'name code');
    const deptId = faculty.department?._id || faculty.department;
    const today = new Date().toISOString().split('T')[0];

    const [studentCount, courseCount, todayAttendance, recentStudents, courses] = await Promise.all([
      Student.countDocuments({ department: deptId, status: 'active' }),
      Course.countDocuments({ faculty: faculty._id }),
      Attendance.countDocuments({ faculty: faculty._id, date: today }),
      Student.find({ department: deptId, status: 'active' })
        .limit(8).sort({ createdAt: -1 }).select('name registerNumber academicYear semester program'),
      Course.find({ faculty: faculty._id })
        .populate('enrolledStudents', 'name registerNumber')
        .sort({ createdAt: -1 }),
    ]);

    res.json({
      stats: { studentCount, courseCount, todayAttendance },
      recentStudents,
      courses,
      faculty: { name: faculty.name, department: faculty.department, designation: faculty.designation },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Faculty analytics (NEW)
router.get('/analytics', protect, facultyOnly, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.faculty._id);
    const today = new Date();
    const last7Days = new Date(today);
    last7Days.setDate(today.getDate() - 7);

    // 1. Attendance trend (last 7 days)
    const attendanceRecords = await Attendance.aggregate([
      { $match: { faculty: faculty._id, date: { $gte: last7Days.toISOString().split('T')[0] } } },
      { $group: { _id: '$date', present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } }, absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } } } },
      { $sort: { _id: 1 } },
    ]);
    const attendanceTrend = attendanceRecords.map((r) => ({ date: r._id, present: r.present, absent: r.absent }));

    // 2. Assignment stats
    const assignments = await Assignment.find({ createdBy: faculty._id });
    let pendingCount = 0, gradedCount = 0;
    assignments.forEach((a) => {
      a.submissions.forEach((s) => {
        if (s.status === 'graded') gradedCount++;
        else pendingCount++;
      });
    });

    // 3. Exam stats
    const upcomingExams = await Exam.countDocuments({ createdBy: faculty._id, examDate: { $gte: today.toISOString().split('T')[0] } });
    const completedExams = await Exam.countDocuments({ createdBy: faculty._id, examDate: { $lt: today.toISOString().split('T')[0] } });

    // 4. Department Leaderboard (Top 5)
    const topStudents = await Student.find({ department: faculty.department, status: 'active' })
      .sort({ points: -1 })
      .limit(5)
      .select('name points registerNumber');

    // 5. Contest & Challenge Engagement
    const Contest = require('../models/Contest');
    const Challenge = require('../models/Challenge');
    const [contestCount, challengeCount] = await Promise.all([
      Contest.countDocuments({}),
      Challenge.countDocuments({ isActive: true })
    ]);

    // 6. Academic Risk Prediction (USING SHARED SERVICE)
    const { calculateStudentRisk } = require('../services/riskService');
    const allDeptStudents = await Student.find({ department: faculty.department, status: 'active' }).select('name registerNumber');
    const riskAnalytics = await Promise.all(
      allDeptStudents.map(async s => {
        const risk = await calculateStudentRisk(s._id, faculty._id);
        return { ...risk, name: s.name, registerNumber: s.registerNumber };
      })
    );

    const atRiskStudents = riskAnalytics.filter(r => r.riskLevel !== 'Low');

    res.json({
      attendanceTrend,
      assignmentStats: { pending: pendingCount, graded: gradedCount, total: pendingCount + gradedCount },
      examStats: { upcoming: upcomingExams, completed: completedExams },
      topStudents,
      engagementStats: { contestCount, challengeCount },
      atRiskStudents: atRiskStudents.slice(0, 10),
      riskSummary: {
        high: atRiskStudents.filter(r => r.riskLevel === 'High').length,
        medium: atRiskStudents.filter(r => r.riskLevel === 'Medium').length,
        total: allDeptStudents.length
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Faculty courses list
router.get('/courses', protect, facultyOnly, async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.faculty._id })
      .populate('enrolledStudents', 'name registerNumber academicYear semester')
      .populate('department', 'name code')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
