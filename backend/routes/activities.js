const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const Student = require('../models/Student');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/', async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    const total = await Activity.countDocuments(query);
    const activities = await Activity.find(query)
      .populate('student', 'name email avatar')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { activities, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id).populate('student', 'name email avatar points level');
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, data: activity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const activity = await Activity.create({
      ...req.body,
      aiVerification: { result: 'unverified', confidence: 0 },
    });
    res.status(201).json({ success: true, data: activity });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status, pointsAwarded } = req.body;
    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      { status, pointsAwarded: pointsAwarded || 0 },
      { new: true }
    );
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });
    if (status === 'approved' && pointsAwarded) {
      await Student.findByIdAndUpdate(activity.student, {
        $inc: { points: pointsAwarded },
        $addToSet: { completedActivities: activity._id },
      });
    }

    // Send Notification to student
    const { sendNotification } = require('../utils/notificationHelper');
    const type = status === 'approved' ? 'reward' : 'alert';
    const message = status === 'approved' 
      ? `Your eco-activity "${activity.title}" was approved! You earned ${pointsAwarded} points.`
      : `Your eco-activity "${activity.title}" was rejected. Please review the guidelines.`;
    
    await sendNotification({
      title: `Activity ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message,
      type,
      students: [activity.student],
      senderId: req.admin._id,
      senderModel: 'Admin'
    });

    res.json({ success: true, data: activity });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id/ai-override', async (req, res) => {
  try {
    const { result } = req.body;
    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      { 'aiVerification.result': result, 'aiVerification.adminOverride': true },
      { new: true }
    );
    res.json(activity);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Activity deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
