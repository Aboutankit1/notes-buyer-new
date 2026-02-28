const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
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
  currency: {
    type: String,
    default: 'usd'
  },
  status: {
    type: String,
    enum: ['pending', 'complete', 'expired'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['initiated', 'paid', 'failed'],
    default: 'initiated'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);
