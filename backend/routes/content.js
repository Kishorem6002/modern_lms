const express = require('express');
const router = express.Router();
const Content = require('../models/Content');
const { protect, adminOnly } = require('../middleware/auth');

// All authenticated users: read published content
router.get('/', protect, async (req, res) => {
  try {
    const { type } = req.query;
    const query = req.userRole === 'admin' ? {} : { isPublished: true };
    if (type) query.type = type;
    const content = await Content.find(query).sort({ createdAt: -1 });
    res.json(content);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin only: create, update, delete
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const content = await Content.create(req.body);
    res.status(201).json(content);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const content = await Content.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!content) return res.status(404).json({ message: 'Content not found' });
    res.json(content);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Content.findByIdAndDelete(req.params.id);
    res.json({ message: 'Content deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
