const express = require('express');
const router = express.Router();
const Contest = require('../models/Contest');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

// Admin: create contest
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const contest = await Contest.create({ ...req.body, createdBy: req.admin._id });
    res.status(201).json(contest);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: update contest
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const contest = await Contest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!contest) return res.status(404).json({ message: 'Contest not found' });
    res.json(contest);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: delete contest
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Contest.findByIdAndDelete(req.params.id);
    res.json({ message: 'Contest deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: publish results
router.put('/:id/results', protect, adminOnly, async (req, res) => {
  try {
    const { results } = req.body; // [{ student, rank, score, remarks }]
    const contest = await Contest.findByIdAndUpdate(
      req.params.id,
      { results, status: 'completed' },
      { new: true }
    ).populate('results.student', 'name email');
    res.json(contest);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: view all contests with participants — MUST be before GET /
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const contests = await Contest.find()
      .populate('participants', 'name email')
      .populate('results.student', 'name email')
      .sort({ createdAt: -1 });
    res.json(contests);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Student/Public: view available contests — keep after /admin/all
router.get('/', protect, async (req, res) => {
  try {
    const contests = await Contest.find()
      .populate('results.student', 'name')
      .sort({ createdAt: -1 });
    res.json(contests);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Student: register for contest
router.post('/:id/register', protect, studentOnly, async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) return res.status(404).json({ message: 'Contest not found' });
    if (contest.status === 'completed') return res.status(400).json({ message: 'Contest already completed' });
    if (contest.participants.includes(req.student._id))
      return res.status(400).json({ message: 'Already registered' });
    if (contest.participants.length >= contest.maxParticipants)
      return res.status(400).json({ message: 'Contest is full' });
    contest.participants.push(req.student._id);
    await contest.save();
    res.json({ message: 'Registered successfully', contest });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
