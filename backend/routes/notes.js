const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const Note = require('../models/Note');
const Purchase = require('../models/Purchase');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Configure multer for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}_${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files allowed'), false);
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Upload note (admin only)
router.post('/upload', auth, adminOnly, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ detail: 'No file uploaded' });
    }

    const { title, topic_id, course_id } = req.body;

    const note = new Note({
      title,
      filename: req.file.filename,
      fileSize: req.file.size,
      topicId: topic_id,
      courseId: course_id
    });
    await note.save();

    res.json(note);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// View note (requires purchase or admin)
router.get('/:noteId/view', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) {
      return res.status(404).json({ detail: 'Note not found' });
    }

    // Check access
    if (req.user.role !== 'admin') {
      const purchase = await Purchase.findOne({
        userId: req.user._id,
        courseId: note.courseId,
        status: 'completed'
      });
      if (!purchase) {
        return res.status(403).json({ detail: 'Purchase required' });
      }
    }

    const filePath = path.join(__dirname, '../uploads', note.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ detail: 'File not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Download note (requires purchase or admin)
router.get('/:noteId/download', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) {
      return res.status(404).json({ detail: 'Note not found' });
    }

    // Check access
    if (req.user.role !== 'admin') {
      const purchase = await Purchase.findOne({
        userId: req.user._id,
        courseId: note.courseId,
        status: 'completed'
      });
      if (!purchase) {
        return res.status(403).json({ detail: 'Purchase required' });
      }
    }

    const filePath = path.join(__dirname, '../uploads', note.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ detail: 'File not found' });
    }

    res.download(filePath, `${note.title}.pdf`);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Delete note (admin only)
router.delete('/:noteId', auth, adminOnly, async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) {
      return res.status(404).json({ detail: 'Note not found' });
    }

    // Delete file
    const filePath = path.join(__dirname, '../uploads', note.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Note.findByIdAndDelete(req.params.noteId);

    res.json({ message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

module.exports = router;
