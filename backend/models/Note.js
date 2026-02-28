const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  filename: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  topicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  }
}, {
  timestamps: true
});

// Transform output
noteSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.topic_id = ret.topicId;
    ret.course_id = ret.courseId;
    ret.file_size = ret.fileSize;
    ret.created_at = ret.createdAt;
    delete ret._id;
    delete ret.__v;
    delete ret.topicId;
    delete ret.courseId;
    delete ret.fileSize;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  }
});

module.exports = mongoose.model('Note', noteSchema);
