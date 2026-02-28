const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  sessionId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Transform output
purchaseSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.user_id = ret.userId;
    ret.course_id = ret.courseId;
    ret.session_id = ret.sessionId;
    ret.purchased_at = ret.createdAt;
    delete ret._id;
    delete ret.__v;
    delete ret.userId;
    delete ret.courseId;
    delete ret.sessionId;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  }
});

module.exports = mongoose.model('Purchase', purchaseSchema);
