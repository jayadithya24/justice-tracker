const express = require('express');
const router = express.Router();
const Case = require('../models/Case');
const { protect, admin } = require('../middleware/auth');

// Create case
router.post('/', protect, admin, async (req, res) => {
  try {
    const case_ = await Case.create({...req.body, createdBy: req.user._id});
    res.status(201).json(case_);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all cases
router.get('/', protect, async (req, res) => {
  try {
    const cases = await Case.find().populate('createdBy', 'name email').sort('-createdAt');
    res.json(cases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single case
router.get('/:id', protect, async (req, res) => {
  try {
    const case_ = await Case.findById(req.params.id).populate('createdBy', 'name email');
    if (!case_) return res.status(404).json({ message: 'Case not found' });
    res.json(case_);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update case
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const case_ = await Case.findByIdAndUpdate(req.params.id, {...req.body, updatedAt: Date.now()}, {new: true});
    if (!case_) return res.status(404).json({ message: 'Case not found' });
    res.json(case_);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete case
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const case_ = await Case.findByIdAndDelete(req.params.id);
    if (!case_) return res.status(404).json({ message: 'Case not found' });
    res.json({ message: 'Case deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;