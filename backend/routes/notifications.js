const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');

// List notifications (Admin views all, Student views relevant)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.userRole === 'student') {
      query = {
        $or: [
          { targetStudents: req.student._id },
          {
            targetRoles: 'student',
            targetDepartment: { $in: [null, req.student.department] },
            $or: [
              { targetStudents: { $exists: false } },
              { targetStudents: { $size: 0 } }
            ]
          }
        ]
      };
    }
    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: notifications });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Post notification (Admin or Faculty)
router.post('/', protect, async (req, res) => {
  try {
    if (req.userRole !== 'admin' && req.userRole !== 'faculty') return res.status(403).json({ message: 'Access denied' });
    
    const payload = { 
      ...req.body, 
      sentBy: req.userRole === 'admin' ? req.admin._id : req.faculty._id,
      senderModel: req.userRole === 'admin' ? 'Admin' : 'Faculty'
    };
    const n = await Notification.create(payload);
    res.status(201).json(n);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Mark as read (Student)
router.post('/:id/read', protect, async (req, res) => {
  try {
    if (req.userRole !== 'student') return res.status(403).json({ message: 'Only students can mark as read' });
    await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.student._id } });
    res.json({ message: 'Marked as read' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin only delete
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
