const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const { protect, admin } = require('../middleware/auth');

// Create budget
router.post('/', protect, admin, async (req, res) => {
  try {
    const budget = await Budget.create(req.body);
    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all budgets
router.get('/', protect, async (req, res) => {
  try {
    const budgets = await Budget.find().sort('-createdAt');
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single budget
router.get('/:id', protect, async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update budget
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const budget = await Budget.findByIdAndUpdate(req.params.id, {...req.body, updatedAt: Date.now()}, {new: true});
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete budget
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const budget = await Budget.findByIdAndDelete(req.params.id);
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;