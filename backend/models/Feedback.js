const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  message: { type: String, required: true },
  category: { type: String, enum: ['academic', 'technical', 'facility', 'other'], default: 'other' },
  status: { type: String, enum: ['pending', 'responded'], default: 'pending' },
  adminReply: { type: String, default: '' },
  repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  repliedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
