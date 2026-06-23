const express = require('express');
const router = express.Router();
const Challenge = require('../models/Challenge');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

const isFacultyOrAdmin = (req, res, next) => {
  if (req.userRole === 'admin' || req.userRole === 'faculty') return next();
  res.status(403).json({ message: 'Access denied' });
};

// ── Helper: build audience filter for a student ──────────
const buildStudentFilter = (student) => ({
  isPublished: true,
  isActive: true,
  $or: [
    { 'audience.allStudents': true },
    { 'audience.departments': student.department },
    { 'audience.specificStudents': student._id },
    { 'audience.academicYears': student.academicYear },
    { 'audience.semesters': student.semester },
  ],
});

// ── Admin/Faculty: GET all challenges (with filters) ─────
router.get('/', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { challengeType, platform, difficulty, category, status, search } = req.query;
    const query = {};
    
    if (challengeType) query.challengeType = challengeType;
    if (platform) query.platform = platform;
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search) query.title = new RegExp(search, 'i');

    const challenges = await Challenge.find(query)
      .populate('audience.departments', 'name code')
      .populate('audience.specificStudents', 'name registerNumber')
      .populate('submissions.student', 'name registerNumber email')
      .populate('submissions.verifiedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(challenges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Student: GET assigned challenges ─────────────────────
router.get('/student/my-challenges', protect, studentOnly, async (req, res) => {
  try {
    const { challengeType, platform, difficulty, status } = req.query;
    const query = buildStudentFilter(req.student);
    
    if (challengeType) query.challengeType = challengeType;
    if (platform) query.platform = platform;
    if (difficulty) query.difficulty = difficulty;

    const challenges = await Challenge.find(query)
      .populate('audience.departments', 'name')
      .sort({ createdAt: -1 });

    // Annotate each with student's submission status
    const sid = req.student._id.toString();
    const result = challenges.map((c) => {
      const submission = c.submissions.find((s) => s.student.toString() === sid);
      return {
        ...c.toObject(),
        mySubmission: submission || null,
        hasSubmitted: !!submission,
        submissionStatus: submission?.status || 'not-submitted',
      };
    });

    // Filter by submission status if requested
    if (status === 'completed') {
      return res.json(result.filter((c) => c.hasSubmitted && c.mySubmission.status === 'accepted'));
    }
    if (status === 'pending') {
      return res.json(result.filter((c) => !c.hasSubmitted));
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET single challenge ──────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate('audience.departments', 'name code')
      .populate('audience.specificStudents', 'name registerNumber email')
      .populate('submissions.student', 'name registerNumber email')
      .populate('submissions.verifiedBy', 'name');
    
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });
    res.json(challenge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Admin/Faculty: CREATE challenge ───────────────────────
router.post('/', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { audience = {}, ...rest } = req.body;

    // Normalize audience
    const audiencePayload = {
      allStudents: audience.allStudents ?? true,
      departments: audience.allStudents ? [] : (audience.departments || []),
      specificStudents: audience.allStudents ? [] : (audience.specificStudents || []),
      academicYears: audience.allStudents ? [] : (audience.academicYears || []),
      semesters: audience.allStudents ? [] : (audience.semesters || []),
    };

    const challenge = await Challenge.create({
      ...rest,
      audience: audiencePayload,
      createdBy: req.userRole === 'admin' ? req.admin._id : req.faculty._id,
    });

    res.status(201).json(challenge);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Admin/Faculty: UPDATE challenge ───────────────────────
router.put('/:id', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { audience, ...rest } = req.body;
    const update = { ...rest };

    if (audience !== undefined) {
      update.audience = {
        allStudents: audience.allStudents ?? true,
        departments: audience.allStudents ? [] : (audience.departments || []),
        specificStudents: audience.allStudents ? [] : (audience.specificStudents || []),
        academicYears: audience.allStudents ? [] : (audience.academicYears || []),
        semesters: audience.allStudents ? [] : (audience.semesters || []),
      };
    }

    const challenge = await Challenge.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );

    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });
    res.json(challenge);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Admin/Faculty: DELETE challenge ───────────────────────
router.delete('/:id', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    await Challenge.findByIdAndDelete(req.params.id);
    res.json({ message: 'Challenge deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Student: SUBMIT solution ──────────────────────────────
router.post('/:id/submit', protect, studentOnly, async (req, res) => {
  try {
    const { platformSubmissionUrl, screenshotUrl, remarks } = req.body;
    const challenge = await Challenge.findById(req.params.id);
    
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });
    
    const sid = req.student._id;
    const existingIndex = challenge.submissions.findIndex((s) => s.student.toString() === sid.toString());
    
    if (existingIndex !== -1) {
      // Update existing submission
      challenge.submissions[existingIndex] = {
        ...challenge.submissions[existingIndex],
        platformSubmissionUrl: platformSubmissionUrl || challenge.submissions[existingIndex].platformSubmissionUrl,
        screenshotUrl: screenshotUrl || challenge.submissions[existingIndex].screenshotUrl,
        remarks: remarks || challenge.submissions[existingIndex].remarks,
        submittedAt: new Date(),
        status: 'pending',
      };
    } else {
      // New submission
      challenge.submissions.push({
        student: sid,
        platformSubmissionUrl: platformSubmissionUrl || '',
        screenshotUrl: screenshotUrl || '',
        remarks: remarks || '',
        status: 'pending',
      });
    }
    
    await challenge.save();
    res.json({ message: 'Submission recorded successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Faculty/Admin: VERIFY submission ──────────────────────
router.put('/:id/verify/:studentId', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { status, pointsAwarded, remarks } = req.body;
    const verifierId = req.userRole === 'faculty' ? req.faculty._id : req.admin._id;
    
    const challenge = await Challenge.findOneAndUpdate(
      { _id: req.params.id, 'submissions.student': req.params.studentId },
      {
        $set: {
          'submissions.$.status': status,
          'submissions.$.pointsAwarded': pointsAwarded || 0,
          'submissions.$.remarks': remarks || '',
          'submissions.$.verifiedBy': verifierId,
          'submissions.$.verifiedAt': new Date(),
        },
      },
      { new: true }
    ).populate('submissions.student', 'name registerNumber');
    
    if (!challenge) return res.status(404).json({ message: 'Submission not found' });
    
    // Update student points if accepted
    if (status === 'accepted' && pointsAwarded > 0) {
      await require('../models/Student').findByIdAndUpdate(
        req.params.studentId,
        { $inc: { points: pointsAwarded } }
      );
    }
    
    res.json(challenge);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── GET challenge statistics ──────────────────────────────
router.get('/:id/stats', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });
    
    const stats = {
      totalSubmissions: challenge.submissions.length,
      accepted: challenge.submissions.filter((s) => s.status === 'accepted').length,
      pending: challenge.submissions.filter((s) => s.status === 'pending').length,
      rejected: challenge.submissions.filter((s) => ['wrong-answer', 'time-limit-exceeded', 'runtime-error'].includes(s.status)).length,
      totalPointsAwarded: challenge.submissions.reduce((sum, s) => sum + (s.pointsAwarded || 0), 0),
    };
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
