const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const { protect, adminOnly } = require('../middleware/auth');

// Public read (used by registration dropdowns - no auth required)
router.get('/', async (req, res) => {
  try {
    const count = await Department.countDocuments();
    
    // Auto-seed if database is empty
    if (count === 0) {
      const defaults = [
        { name: 'Computer Science & Engineering', code: 'CSE', status: 'active', description: 'Core Computing' },
        { name: 'Information Technology', code: 'IT', status: 'active', description: 'Web & Network' },
        { name: 'Electronics & Communication', code: 'ECE', status: 'active' },
        { name: 'Electrical & Electronics', code: 'EEE', status: 'active' },
        { name: 'Mechanical Engineering', code: 'MECH', status: 'active' },
        { name: 'Civil Engineering', code: 'CIVIL', status: 'active' },
        { name: 'Business Administration', code: 'MBA', status: 'active' }
      ];
      await Department.insertMany(defaults);
    }

    const depts = await Department.find({ status: 'active' }).sort({ name: 1 });
    res.json(depts);
  } catch (err) { 
    console.error('Department fetch error:', err);
    res.status(500).json({ message: 'Server error while fetching departments' }); 
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
