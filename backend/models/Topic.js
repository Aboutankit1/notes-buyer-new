const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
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
topicSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.course_id = ret.courseId;
    ret.created_at = ret.createdAt;
    delete ret._id;
    delete ret.__v;
    delete ret.courseId;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  }
});

module.exports = mongoose.model('Topic', topicSchema);
