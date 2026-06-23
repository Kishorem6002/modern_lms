const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const Student = require('../models/Student');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// Sanitize a CSV cell value to prevent formula injection
const csvCell = (val) => {
  const str = String(val ?? '');
  return /^[=+\-@|]/.test(str) ? `'${str}` : str;
};

router.get('/activities', async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    const activities = await Activity.find(query).populate('student', 'name email');
    const csv = [
      'ID,Student,Email,Title,Category,Status,Points,Date',
      ...activities.map((a) =>
        [
          a._id,
          csvCell(a.student?.name),
          csvCell(a.student?.email),
          csvCell(a.title),
          a.category,
          a.status,
          a.pointsAwarded,
          new Date(a.createdAt).toLocaleDateString(),
        ].join(',')
      ),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=activities_report.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/students', async (req, res) => {
  try {
    const students = await Student.find()
      .select('-completedActivities -password')
      .populate('department', 'name');
    const csv = [
      'ID,Name,Email,RegisterNumber,Department,Program,Batch,AcademicYear,Semester,Points,Status,Joined',
      ...students.map((s) =>
        [
          s._id,
          `"${csvCell(s.name)}"`,
          csvCell(s.email),
          s.registerNumber || '',
          `"${csvCell(s.department?.name || '')}"`,
          s.program || '',
          s.batch || '',
          s.academicYear || '',
          s.semester || '',
          s.points,
          s.status,
          new Date(s.createdAt).toLocaleDateString(),
        ].join(',')
      ),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=students_report.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
