const express = require('express');
const router = express.Router();
const EngagementActivity = require('../models/EngagementActivity');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

const isFacultyOrAdmin = (req, res, next) => {
  if (req.userRole === 'admin' || req.userRole === 'faculty') return next();
  res.status(403).json({ success: false, message: 'Access denied' });
};

// ── Helper: build audience filter for a student ──────────
const buildStudentFilter = (student) => ({
  isPublished: true,
  $or: [
    { 'audience.allStudents': true },
    { 'audience.departments': student.department },
    { 'audience.specificStudents': student._id },
  ],
});

// ── Admin/Faculty: GET all (with filters) ────────────────
router.get('/admin/all', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { type, status, department, search } = req.query;
    const query = {};
    if (type)       query.type   = type;
    if (status)     query.status = status;
    if (department) query['audience.departments'] = department;
    if (search)     query.title  = new RegExp(search, 'i');

    const activities = await EngagementActivity.find(query)
      .populate('audience.departments', 'name code')
      .populate('audience.specificStudents', 'name registerNumber')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: activities });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Student: GET assigned activities ────────────────────
router.get('/', protect, studentOnly, async (req, res) => {
  try {
    const { type, status } = req.query;
    const query = buildStudentFilter(req.student);
    if (type)   query.type   = type;
    if (status) query.status = status;

    const activities = await EngagementActivity.find(query)
      .populate('audience.departments', 'name')
      .sort({ startDate: 1 });

    // Annotate each with whether student is registered
    const sid = req.student._id.toString();
    const result = activities.map((a) => ({
      ...a.toObject(),
      isRegistered: a.participants.some((p) => p.toString() === sid),
    }));

    res.json({ success: true, data: result });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── GET single ───────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const activity = await EngagementActivity.findById(req.params.id)
      .populate('audience.departments', 'name code')
      .populate('audience.specificStudents', 'name registerNumber email')
      .populate('participants', 'name registerNumber email')
      .populate('results.student', 'name registerNumber');
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, data: activity });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Admin/Faculty: CREATE ────────────────────────────────
router.post('/', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { audience = {}, ...rest } = req.body;

    // Normalise audience
    const audiencePayload = {
      allStudents:      audience.allStudents ?? true,
      departments:      audience.allStudents ? [] : (audience.departments || []),
      specificStudents: audience.allStudents ? [] : (audience.specificStudents || []),
    };

    const activity = await EngagementActivity.create({
      ...rest,
      audience: audiencePayload,
      createdBy:     req.userRole === 'faculty' ? req.faculty._id : req.admin._id,
      createdByRole: req.userRole === 'faculty' ? 'Faculty' : 'Admin',
    });

    // Notify targeted audience
    await sendNotification({
      title: 'New Engagement Invitation',
      message: `You are invited to participate in: ${activity.title}`,
      type: 'engagement',
      dept: audiencePayload.allStudents ? null : (audiencePayload.departments[0] || null),
      students: audiencePayload.specificStudents,
      senderId: activity.createdBy,
      senderModel: activity.createdByRole
    });

    res.status(201).json({ success: true, data: activity });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// ── Admin/Faculty: UPDATE ────────────────────────────────
router.put('/:id', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { audience, ...rest } = req.body;
    const update = { ...rest };

    if (audience !== undefined) {
      update.audience = {
        allStudents:      audience.allStudents ?? true,
        departments:      audience.allStudents ? [] : (audience.departments || []),
        specificStudents: audience.allStudents ? [] : (audience.specificStudents || []),
      };
    }

    const activity = await EngagementActivity.findByIdAndUpdate(
      req.params.id, update, { new: true, runValidators: true }
    ).populate('audience.departments', 'name code');

    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, data: activity });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// ── Admin/Faculty: DELETE ────────────────────────────────
router.delete('/:id', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    await EngagementActivity.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Activity deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Student: REGISTER ────────────────────────────────────
router.post('/:id/register', protect, studentOnly, async (req, res) => {
  try {
    const activity = await EngagementActivity.findById(req.params.id);
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    if (activity.status === 'completed' || activity.status === 'cancelled')
      return res.status(400).json({ success: false, message: 'Registration is closed' });

    const sid = req.student._id;
    if (activity.participants.some((p) => p.toString() === sid.toString()))
      return res.status(400).json({ success: false, message: 'Already registered' });

    if (activity.maxParticipants > 0 && activity.participants.length >= activity.maxParticipants)
      return res.status(400).json({ success: false, message: 'Registrations are full' });

    activity.participants.push(sid);
    await activity.save();
    res.json({ success: true, message: 'Registered successfully' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// ── Admin: PUBLISH RESULTS ───────────────────────────────
router.put('/:id/results', protect, isFacultyOrAdmin, async (req, res) => {
  try {
    const { results } = req.body;
    const activity = await EngagementActivity.findByIdAndUpdate(
      req.params.id,
      { results, status: 'completed' },
      { new: true }
    ).populate('results.student', 'name registerNumber');
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, data: activity });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
