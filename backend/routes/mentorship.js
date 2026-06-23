const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const MentorshipMeeting = require('../models/MentorshipMeeting');
const { protect } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// 1. Faculty: Log Meeting
router.post('/meeting', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty') return res.status(403).json({ message: 'Faculty access only' });
    const meeting = await MentorshipMeeting.create({ ...req.body, mentor: req.faculty._id });
    await sendNotification({
      title: 'Mentorship Session Logged',
      message: `A new mentorship session summary has been added by your mentor.`,
      type: 'mentorship',
      students: [req.body.student],
      senderId: req.faculty._id,
      senderModel: 'Faculty'
    });
    res.status(201).json({ success: true, data: meeting });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// 2. Student: View own history
router.get('/my-history', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
    const history = await MentorshipMeeting.find({ student: req.student._id })
      .sort({ meetingDate: -1 })
      .populate('mentor', 'name designation phone');
    res.json({ success: true, data: history });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// 3. Student: Get own mentor info
router.get('/my-mentor', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Student access only' });
    const student = await Student.findById(req.student._id).populate('mentor', 'name email phone designation department');
    if (!student.mentor) return res.status(404).json({ message: 'No mentor assigned' });
    res.json(student.mentor);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// 4. Faculty: Get own mentees (students where mentor = this faculty)
router.get('/mentees', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty') return res.status(403).json({ message: 'Faculty access only' });
    const mentees = await Student.find({ mentor: req.faculty._id, status: 'active' })
      .select('name email registerNumber program batch academicYear semester points')
      .sort({ name: 1 });
    res.json(mentees);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// 5. Faculty: Get meeting history for a specific student
router.get('/history/:studentId', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') return res.status(403).json({ message: 'Faculty access only' });
    const history = await MentorshipMeeting.find({ student: req.params.studentId })
      .sort({ meetingDate: -1 })
      .populate('mentor', 'name designation');
    res.json(history);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
