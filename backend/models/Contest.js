const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: 'general' },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  maxParticipants: { type: Number, default: 100 },
  prizes: { type: String, default: '' },
  status: { type: String, enum: ['upcoming', 'active', 'completed'], default: 'upcoming' },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  results: [
    {
      student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
      rank: { type: Number },
      score: { type: Number },
      remarks: { type: String, default: '' },
    },
  ],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
}, { timestamps: true });

module.exports = mongoose.model('Contest', contestSchema);
