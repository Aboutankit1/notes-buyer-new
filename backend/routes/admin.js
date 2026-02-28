const express = require('express');
const Course = require('../models/Course');
const Topic = require('../models/Topic');
const Note = require('../models/Note');
const Purchase = require('../models/Purchase');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get admin's courses
router.get('/courses', auth, adminOnly, async (req, res) => {
  try {
    const courses = await Course.find({ adminId: req.user._id }).sort({ createdAt: -1 });
    
    const result = await Promise.all(courses.map(async (course) => {
      const topicsCount = await Topic.countDocuments({ courseId: course._id });
      const notesCount = await Note.countDocuments({ courseId: course._id });
      return {
        ...course.toJSON(),
        topics_count: topicsCount,
        notes_count: notesCount
      };
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Get admin stats
router.get('/stats', auth, adminOnly, async (req, res) => {
  try {
    // Get admin's courses
    const courses = await Course.find({ adminId: req.user._id });
    const courseIds = courses.map(c => c._id);

    const coursesCount = courses.length;
    const topicsCount = await Topic.countDocuments({ courseId: { $in: courseIds } });
    const notesCount = await Note.countDocuments({ courseId: { $in: courseIds } });

    // Get purchases for admin's courses
    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: 'completed'
    });

    const totalSales = purchases.reduce((sum, p) => sum + p.amount, 0);
    const uniqueStudents = [...new Set(purchases.map(p => p.userId.toString()))];

    res.json({
      courses_count: coursesCount,
      topics_count: topicsCount,
      notes_count: notesCount,
      total_sales: totalSales,
      total_students: uniqueStudents.length,
      total_purchases: purchases.length
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

module.exports = router;
