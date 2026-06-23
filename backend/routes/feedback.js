const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

// Student: submit feedback
router.post('/', protect, studentOnly, async (req, res) => {
  try {
    const feedback = await Feedback.create({ ...req.body, student: req.student._id });
    res.status(201).json(feedback);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Student: view own feedback
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ student: req.student._id }).sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: view all feedback
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, category } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    const feedbacks = await Feedback.find(query).populate('student', 'name email').sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: reply to feedback
router.put('/:id/reply', protect, adminOnly, async (req, res) => {
  try {
    const { adminReply } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { adminReply, status: 'responded', repliedBy: req.admin._id, repliedAt: new Date() },
      { new: true }
    ).populate('student', 'name email');
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    res.json(feedback);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: delete feedback
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ message: 'Feedback deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
