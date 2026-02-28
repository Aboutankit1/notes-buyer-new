const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  thumbnailUrl: {
    type: String,
    default: 'https://images.unsplash.com/photo-1616627503062-6c26ed4c73b7?w=400'
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Transform output
courseSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.thumbnail_url = ret.thumbnailUrl;
    ret.admin_id = ret.adminId;
    ret.created_at = ret.createdAt;
    delete ret._id;
    delete ret.__v;
    delete ret.thumbnailUrl;
    delete ret.adminId;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  }
});

module.exports = mongoose.model('Course', courseSchema);
