const express = require('express');
const Course = require('../models/Course');
const Topic = require('../models/Topic');
const Note = require('../models/Note');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all courses (public)
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    
    // Add counts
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

// Get single course (public)
router.get('/:courseId', async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ detail: 'Course not found' });
    }

    const topicsCount = await Topic.countDocuments({ courseId: course._id });
    const notesCount = await Note.countDocuments({ courseId: course._id });

    res.json({
      ...course.toJSON(),
      topics_count: topicsCount,
      notes_count: notesCount
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Get topics for a course (public)
router.get('/:courseId/topics', async (req, res) => {
  try {
    const topics = await Topic.find({ courseId: req.params.courseId }).sort({ createdAt: 1 });
    
    const result = await Promise.all(topics.map(async (topic) => {
      const notesCount = await Note.countDocuments({ topicId: topic._id });
      return {
        ...topic.toJSON(),
        notes_count: notesCount
      };
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Get notes for a course (public)
router.get('/:courseId/notes', async (req, res) => {
  try {
    const notes = await Note.find({ courseId: req.params.courseId }).sort({ createdAt: 1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Create course (admin only)
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { title, description, price, thumbnail_url } = req.body;

    const course = new Course({
      title,
      description,
      price,
      thumbnailUrl: thumbnail_url || undefined,
      adminId: req.user._id
    });
    await course.save();

    res.json({
      ...course.toJSON(),
      topics_count: 0,
      notes_count: 0
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Update course (admin only)
router.put('/:courseId', auth, adminOnly, async (req, res) => {
  try {
    const { title, description, price, thumbnail_url } = req.body;
    
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ detail: 'Course not found' });
    }

    if (title) course.title = title;
    if (description) course.description = description;
    if (price !== undefined) course.price = price;
    if (thumbnail_url) course.thumbnailUrl = thumbnail_url;

    await course.save();

    const topicsCount = await Topic.countDocuments({ courseId: course._id });
    const notesCount = await Note.countDocuments({ courseId: course._id });

    res.json({
      ...course.toJSON(),
      topics_count: topicsCount,
      notes_count: notesCount
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Delete course (admin only)
router.delete('/:courseId', auth, adminOnly, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.courseId);
    if (!course) {
      return res.status(404).json({ detail: 'Course not found' });
    }

    // Delete associated topics and notes
    await Topic.deleteMany({ courseId: req.params.courseId });
    await Note.deleteMany({ courseId: req.params.courseId });

    res.json({ message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

module.exports = router;
