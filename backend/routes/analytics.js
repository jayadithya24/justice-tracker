const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Case = require('../models/Case');
const Budget = require('../models/Budget');
const { protect } = require('../middleware/auth');

// @desc    Get dashboard stats
// @route   GET /api/analytics/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const activeCases = await Case.countDocuments({ status: { $ne: 'Closed' } });

    res.json({
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      activeCases
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get complaints by category
// @route   GET /api/analytics/complaints-by-category
router.get('/complaints-by-category', protect, async (req, res) => {
  try {
    const categories = ['Infrastructure', 'Healthcare', 'Education', 'Public Safety', 'Environment', 'Other'];
    const result = [];

    for (const category of categories) {
      const count = await Complaint.countDocuments({ category });
      result.push({ category, count });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get complaints trend
// @route   GET /api/analytics/complaints-trend
router.get('/complaints-trend', protect, async (req, res) => {
  try {
    const { range = 'month' } = req.query;
    let days = 30;
    
    if (range === 'week') days = 7;
    if (range === 'quarter') days = 90;
    if (range === 'year') days = 365;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const complaints = await Complaint.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    const formattedData = complaints.map(item => ({
      date: `${item._id.year}-${item._id.month}-${item._id.day}`,
      count: item.count
    }));

    res.json(formattedData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get category distribution
// @route   GET /api/analytics/category-distribution
router.get('/category-distribution', protect, async (req, res) => {
  try {
    const distribution = await Complaint.aggregate([
      {
        $group: {
          _id: '$category',
          value: { $sum: 1 }
        }
      }
    ]);

    const result = distribution.map(item => ({
      name: item._id,
      value: item.value
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get resolution time by category
// @route   GET /api/analytics/resolution-time
router.get('/resolution-time', protect, async (req, res) => {
  try {
    const resolvedComplaints = await Complaint.find({
      status: 'Resolved',
      resolvedAt: { $exists: true }
    });

    const categoryMap = new Map();

    resolvedComplaints.forEach(complaint => {
      const resolutionTime = Math.ceil(
        (complaint.resolvedAt - complaint.createdAt) / (1000 * 60 * 60 * 24)
      );
      
      if (!categoryMap.has(complaint.category)) {
        categoryMap.set(complaint.category, { total: 0, count: 0 });
      }
      
      const data = categoryMap.get(complaint.category);
      data.total += resolutionTime;
      data.count += 1;
    });

    const result = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      days: Math.round(data.total / data.count)
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get department performance
// @route   GET /api/analytics/department-performance
router.get('/department-performance', protect, async (req, res) => {
  try {
    const departments = ['Infrastructure', 'Healthcare', 'Education', 'Public Safety', 'Environment'];
    const result = [];

    for (const dept of departments) {
      const resolved = await Complaint.countDocuments({ 
        category: dept, 
        status: 'Resolved' 
      });
      const pending = await Complaint.countDocuments({ 
        category: dept, 
        status: { $in: ['Pending', 'Under Review', 'In Progress'] }
      });

      result.push({
        department: dept,
        resolved,
        pending
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;