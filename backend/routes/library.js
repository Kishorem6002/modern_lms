const express = require('express');
const router = express.Router();
const Library = require('../models/Library');
const { protect, adminOnly } = require('../middleware/auth');

// Admin: add resource
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Library.create({ ...req.body, uploadedBy: req.admin._id });
    res.status(201).json(resource);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: update resource
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Library.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json(resource);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Admin: delete resource
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Library.findByIdAndDelete(req.params.id);
    res.json({ message: 'Resource deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// All authenticated users: view resources
router.get('/', protect, async (req, res) => {
  try {
    const { type, subject, search } = req.query;
    const query = {};
    if (req.userRole !== 'admin') query.isPublished = true;
    if (type) query.type = type;
    if (subject) query.subject = new RegExp(subject, 'i');
    if (search) query.$or = [
      { title: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
    const resources = await Library.find(query).sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Track download/view
router.post('/:id/download', protect, async (req, res) => {
  try {
    const resource = await Library.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } }, { new: true });
    res.json({ url: resource.url, downloads: resource.downloads });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
