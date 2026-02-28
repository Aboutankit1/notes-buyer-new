const express = require('express');
const Topic = require('../models/Topic');
const Note = require('../models/Note');
const Course = require('../models/Course');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Create topic (admin only)
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { title, description, course_id } = req.body;

    // Verify course exists
    const course = await Course.findById(course_id);
    if (!course) {
      return res.status(404).json({ detail: 'Course not found' });
    }

    const topic = new Topic({
      title,
      description,
      courseId: course_id
    });
    await topic.save();

    res.json({
      ...topic.toJSON(),
      notes_count: 0
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Get notes for a topic (public)
router.get('/:topicId/notes', async (req, res) => {
  try {
    const notes = await Note.find({ topicId: req.params.topicId }).sort({ createdAt: 1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Delete topic (admin only)
router.delete('/:topicId', auth, adminOnly, async (req, res) => {
  try {
    const topic = await Topic.findByIdAndDelete(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ detail: 'Topic not found' });
    }

    // Delete associated notes
    await Note.deleteMany({ topicId: req.params.topicId });

    res.json({ message: 'Topic deleted' });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

module.exports = router;
