const express = require('express');
const router = express.Router();
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { protect, adminOnly } = require('../middleware/auth');

const isFacultyOrAdmin = (req, res, next) => {
  if (req.userRole === 'faculty' || req.userRole === 'admin') return next();
  res.status(403).json({ message: 'Access denied' });
};

// ── Admin: CRUD Faculty ──────────────────────────────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { department, search } = req.query;
    const query = {};
    if (department) query.department = department;
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const faculty = await Faculty.find(query).select('-password').sort({ createdAt: -1 });
    res.json(faculty);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');
    validateRequired(['name', 'email', 'password', 'department'], req.body);
    const normalizedEmail = validateEmail(req.body.email);
    validatePassword(req.body.password);
    const exists = await Faculty.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const faculty = await Faculty.create({ ...req.body, email: normalizedEmail });
    const { password: _, ...safe } = faculty.toObject();
    res.status(201).json(safe);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.password && update.password.trim() !== '') {
      const bcrypt = require('bcryptjs');
      update.password = await bcrypt.hash(update.password, 10);
    } else {
      delete update.password;
    }
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).select('-password');
    if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
    res.json(faculty);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Faculty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Faculty Portal ───────────────────────────────────────

// Faculty: get own profile
router.get('/me/profile', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty') return res.status(403).json({ message: 'Faculty access only' });
    const faculty = await Faculty.findById(req.faculty._id).select('-password');
    res.json(faculty);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Faculty: get students in their department
router.get('/my-students', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    let deptId;
    if (req.userRole === 'faculty') {
      const faculty = await require('../models/Faculty').findById(req.faculty._id);
      deptId = faculty.department;
    } else {
      deptId = req.query.department;
    }
    const { batch, academicYear, semester, search, page = 1, limit = 15 } = req.query;
    const query = { status: 'active' };
    if (deptId) query.department = deptId;
    if (batch) query.batch = batch;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = semester;
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { registerNumber: new RegExp(search, 'i') }];
    
    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ name: 1 });
    
    res.json({ students, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Faculty: mark attendance (bulk)
router.post('/attendance/bulk', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { date, records, courseId } = req.body;
    if (!date || !records?.length)
      return res.status(400).json({ message: 'date and records are required' });
    const facultyId = req.userRole === 'faculty' ? req.faculty._id : null;
    const ops = records.map((r) => ({
      updateOne: {
        filter: { student: r.student, date, course: courseId || null },
        update: { $set: { student: r.student, date, status: r.status || 'present', remarks: r.remarks || '', faculty: facultyId, course: courseId || null } },
        upsert: true,
      },
    }));
    await Attendance.bulkWrite(ops);
    res.json({ message: 'Attendance saved successfully' });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ── Faculty: Student Profile APIs (NEW) ──────────────────

// Get student attendance summary
router.get('/student/:id/attendance', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const records = await Attendance.find({ student: req.params.id });
    const present = records.filter((r) => r.status === 'present').length;
    const absent = records.filter((r) => r.status === 'absent').length;
    const total = present + absent;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    res.json({ present, absent, total, percentage });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get student assignments
router.get('/student/:id/assignments', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const assignments = await require('../models/Assignment').find({ 'submissions.student': req.params.id }).select('title maxMarks submissions');
    const result = assignments.map((a) => {
      const sub = a.submissions.find((s) => s.student.toString() === req.params.id);
      return { _id: a._id, title: a.title, maxMarks: a.maxMarks, status: sub?.status || 'pending', marks: sub?.marks || null };
    });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get detailed student analytics for graphical display
router.get('/student/:id/analytics', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    
    const studentId = req.params.id;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // 1. Contest Analytics
    const Contest = require('../models/Contest');
    const contests = await Contest.find({ 'results.student': studentId });
    const contestStats = contests.map(c => {
      const res = c.results.find(r => r.student.toString() === studentId);
      return { title: c.title, score: res.score, rank: res.rank, date: c.endDate };
    });

    // 2. Challenge/Coding Analytics
    const Challenge = require('../models/Challenge');
    const challenges = await Challenge.find({ 'submissions.student': studentId });
    const codingStats = {
      total: challenges.length,
      accepted: challenges.filter(c => c.submissions.find(s => s.student.toString() === studentId && (s.status === 'accepted' || s.status === 'completed'))).length,
      points: challenges.reduce((sum, c) => {
        const sub = c.submissions.find(s => s.student.toString() === studentId);
        return sum + (sub?.pointsAwarded || 0);
      }, 0)
    };

    // 3. Assignment Performance Trend
    const Assignment = require('../models/Assignment');
    const assignments = await Assignment.find({ 'submissions.student': studentId }).sort({ createdAt: 1 });
    const assignmentTrend = assignments.map(a => {
      const sub = a.submissions.find(s => s.student.toString() === studentId);
      return { 
        title: a.title, 
        percentage: sub?.marks ? Math.round((sub.marks / a.maxMarks) * 100) : 0,
        date: a.createdAt
      };
    });

    // 4. Course-wise Breakdown
    const Course = require('../models/Course');
    const studentCourses = await Course.find({ enrolledStudents: studentId });
    const courseBreakdown = await Promise.all(studentCourses.map(async (c) => {
      // Per-course attendance
      const courseAtt = await Attendance.find({ student: studentId, course: c._id });
      const p = courseAtt.filter(r => r.status === 'present').length;
      const t = courseAtt.length;
      const attPct = t > 0 ? Math.round((p / t) * 100) : 0;

      // Per-course assignments
      const courseAssignments = await Assignment.find({ course: c._id, 'submissions.student': studentId });
      const avgScore = courseAssignments.length > 0 
        ? Math.round(courseAssignments.reduce((acc, a) => {
            const sub = a.submissions.find(s => s.student.toString() === studentId);
            return acc + (sub?.marks ? (sub.marks / a.maxMarks) * 100 : 0);
          }, 0) / courseAssignments.length)
        : 0;

      return { title: c.title, attendance: attPct, assignments: avgScore };
    }));

    // 5. Leaderboard Standing
    const allStudents = await Student.find({ status: 'active' }).sort({ points: -1 }).select('_id');
    const rank = allStudents.findIndex(s => s._id.toString() === studentId) + 1;

    res.json({
      contestStats,
      codingStats,
      assignmentTrend,
      courseBreakdown,
      leaderboard: {
        rank,
        totalPoints: student.points,
        level: Math.floor(student.points / 200) + 1
      }
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get student exam results
router.get('/student/:id/exams', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const exams = await require('../models/Exam').find({ 'results.student': req.params.id, isPublished: true }).select('title examType maxMarks results');
    const result = exams.map((e) => {
      const r = e.results.find((res) => res.student.toString() === req.params.id);
      return { _id: e._id, title: e.title, examType: e.examType, maxMarks: e.maxMarks, marksObtained: r?.marksObtained || 0, grade: r?.grade || '' };
    });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
