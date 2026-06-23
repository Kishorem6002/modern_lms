const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// Simple in-memory cache for analytics (5 minutes)
let analyticsCache = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

router.get('/', async (req, res) => {
  try {
    // Check cache
    if (analyticsCache && (Date.now() - cacheTimestamp) < CACHE_DURATION) {
      return res.json(analyticsCache);
    }
    // Combined aggregation for activity stats
    const activityStats = await Activity.aggregate([
      {
        $group: {
          _id: null,
          totalActivities: { $sum: 1 },
          approvedActivities: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          rejectedActivities: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
          pendingActivities: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          totalPoints: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, '$pointsAwarded', 0] } },
        }
      }
    ]);

    const stats = activityStats[0] || { totalActivities: 0, approvedActivities: 0, rejectedActivities: 0, pendingActivities: 0, totalPoints: 0 };

    // Parallel execution for independent queries
    const [totalStudents, categoryStats, monthlyTrend, topStudentsRaw, environmentalStats] = await Promise.all([
      Student.countDocuments(),
      Activity.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Activity.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) } } }, // Approximate 6 months
        { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Student.find().sort({ points: -1 }).limit(5).select('name points'),
      Activity.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const topStudents = topStudentsRaw.map((s) => ({
      _id: s._id,
      name: s.name,
      points: s.points,
      level: Math.floor(s.points / 200) + 1,
    }));

    // Calculate environmental impact
    let treesPlanted = 0, wasteCollected = 0, co2Reduced = 0;
    environmentalStats.forEach((stat) => {
      const count = stat.count;
      switch (stat._id) {
        case 'planting':
          treesPlanted += count * 2;
          co2Reduced += count * 1.5;
          break;
        case 'cleanup':
        case 'recycling':
          wasteCollected += count * 3;
          co2Reduced += count * 0.5;
          break;
        case 'conservation':
          co2Reduced += count * 2;
          break;
        default:
          co2Reduced += count * 0.5;
      }
    });

    res.json({
      totalStudents,
      totalActivities: stats.totalActivities,
      approvedActivities: stats.approvedActivities,
      rejectedActivities: stats.rejectedActivities,
      pendingActivities: stats.pendingActivities,
      categoryStats,
      monthlyTrend,
      topStudents,
      totalPointsDistributed: stats.totalPoints,
      environmentalImpact: {
        treesPlanted,
        co2Reduced,
        wasteCollected,
      },
    });

    // Cache the result
    analyticsCache = {
      totalStudents,
      totalActivities: stats.totalActivities,
      approvedActivities: stats.approvedActivities,
      rejectedActivities: stats.rejectedActivities,
      pendingActivities: stats.pendingActivities,
      categoryStats,
      monthlyTrend,
      topStudents,
      totalPointsDistributed: stats.totalPoints,
      environmentalImpact: {
        treesPlanted,
        co2Reduced,
        wasteCollected,
      },
    };
    cacheTimestamp = Date.now();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
