const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const Notification = require('../models/Notification');
const { protect, adminOnly, studentOnly } = require('../middleware/auth');

// Student: apply for leave
router.post('/', protect, studentOnly, async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, student: req.student._id });
    // Create notification for admin
    await Notification.create({
      title: 'New Leave Application',
      message: `${req.student.name} has applied for leave from ${req.body.fromDate} to ${req.body.toDate}.`,
      type: 'alert',
    });
    res.status(201).json(leave);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Student: view own leave applications
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const leaves = await Leave.find({ student: req.student._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: view all leave requests
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const leaves = await Leave.find(query).populate('student', 'name email department program batch').sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: approve or reject leave
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { status, adminRemarks } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status, adminRemarks, reviewedBy: req.admin._id, reviewedAt: new Date() },
      { new: true }
    ).populate('student', 'name email');
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    // Notify student via notification
    await Notification.create({
      title: `Leave ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your leave request from ${leave.fromDate} to ${leave.toDate} has been ${status}.`,
      type: status === 'approved' ? 'reward' : 'alert',
    });
    res.json(leave);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: delete leave record
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Leave.findByIdAndDelete(req.params.id);
    res.json({ message: 'Leave record deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Parent: view child leave applications
router.get('/parent/:studentId', protect, async (req, res) => {
  try {
    if (req.userRole !== 'parent' && req.userRole !== 'admin') return res.status(403).json({ message: 'Access denied' });
    if (req.userRole === 'parent' && req.parent.student.toString() !== req.params.studentId)
      return res.status(403).json({ message: 'Access denied' });
    const leaves = await Leave.find({ student: req.params.studentId }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
