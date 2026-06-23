const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const Notification = require('../models/Notification');
const Content = require('../models/Content');
const { protect, studentOnly } = require('../middleware/auth');

// Multer config — store in backend/uploads/profiles/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'profiles');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `student_${req.student._id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only JPG, PNG, or WEBP images are allowed'));
  },
});

router.use(protect, studentOnly);

// My profile
router.get('/profile', async (req, res) => {
  try {
    const student = await Student.findById(req.student._id)
      .populate('department', 'name code')
      .populate('completedActivities', 'title category status');
    res.json(student);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/profile', async (req, res) => {
  try {
    const allowed = {
      name: req.body.name,
      phone: req.body.phone,
      address: req.body.address,
      dateOfBirth: req.body.dateOfBirth,
      gender: req.body.gender,
      guardianName: req.body.guardianName,
      guardianPhone: req.body.guardianPhone,
      guardianRelation: req.body.guardianRelation,
      profilePhoto: req.body.profilePhoto,
      skills: req.body.skills,
      interests: req.body.interests,
      careerGoal: req.body.careerGoal,
      locationPreference: req.body.locationPreference,
    };
    // Remove undefined keys
    Object.keys(allowed).forEach((k) => allowed[k] === undefined && delete allowed[k]);
    const student = await Student.findByIdAndUpdate(req.student._id, allowed, { new: true }).select('-password');
    res.json(student);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT /api/student-portal/profile/photo  — upload profile photo
router.post('/profile/photo', (req, res) => {
  upload.single('photo')(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    try {
      const photoUrl = `/uploads/profiles/${req.file.filename}`;
      const student = await Student.findByIdAndUpdate(
        req.student._id,
        { profilePhoto: photoUrl },
        { new: true }
      ).select('-password');
      res.json({ profilePhoto: student.profilePhoto });
    } catch (err) { res.status(500).json({ message: err.message }); }
  });
});

// My activities
router.get('/activities', async (req, res) => {
  try {
    const activities = await Activity.find({ student: req.student._id }).sort({ createdAt: -1 });
    res.json(activities);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/activities', async (req, res) => {
  try {
    const { student: _ignored, aiVerification: _av, ...rest } = req.body;
    const activity = await Activity.create({
      ...rest,
      student: req.student._id,
      aiVerification: { result: 'unverified', confidence: 0 },
    });
    res.status(201).json(activity);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Challenges — delegate to the new audience-aware query
router.get('/challenges', async (req, res) => {
  try {
    const student = req.student;
    const challenges = await Challenge.find({
      isPublished: true,
      isActive: true,
      $or: [
        { 'audience.allStudents': true },
        { 'audience.departments': student.department },
        { 'audience.specificStudents': student._id },
        { 'audience.academicYears': student.academicYear },
        { 'audience.semesters': student.semester },
      ],
    }).sort({ createdAt: -1 });
    const sid = student._id.toString();
    const result = challenges.map((c) => {
      const submission = c.submissions.find((s) => s.student.toString() === sid);
      return { ...c.toObject(), mySubmission: submission || null, hasSubmitted: !!submission };
    });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const students = await Student.find({ status: 'active' })
      .select('name email points department program batch academicYear')
      .sort({ points: -1 })
      .limit(20);
    res.json(students.map((s, i) => ({
      rank: i + 1,
      ...s.toObject(),
      level: Math.floor(s.points / 200) + 1,
    })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Content
router.get('/content', async (req, res) => {
  try {
    const { type } = req.query;
    const query = { isPublished: true };
    if (type) query.type = type;
    const content = await Content.find(query).sort({ createdAt: -1 });
    res.json(content);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Student Analytics Overview
router.get('/analytics', async (req, res) => {
  try {
    const studentId = req.student._id;
    const student = await Student.findById(studentId);

    // 1. Leaderboard Rank
    const allStudents = await Student.find({ status: 'active' }).sort({ points: -1 }).select('_id');
    const rank = allStudents.findIndex(s => s._id.toString() === studentId.toString()) + 1;

    // 2. Challenge/Coding Stats
    const challenges = await Challenge.find({ 'submissions.student': studentId });
    const codingStats = {
      total: challenges.length,
      accepted: challenges.filter(c => c.submissions.find(s => s.student.toString() === studentId.toString() && (s.status === 'accepted' || s.status === 'completed'))).length,
      points: challenges.reduce((sum, c) => {
        const sub = c.submissions.find(s => s.student.toString() === studentId.toString());
        return sum + (sub?.pointsAwarded || 0);
      }, 0)
    };

    // 3. Assignment & Attendance Risk (USING SHARED SERVICE)
    const { calculateStudentRisk } = require('../services/riskService');
    const riskData = await calculateStudentRisk(studentId);

    res.json({
      success: true,
      rank,
      codingStats,
      riskData,
      totalPoints: student.points,
      level: Math.floor(student.points / 200) + 1
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
